"""Use the WebUI from another machine or a phone, behind a password.

A second door to the same app: another uvicorn server, on its own port, in the
event loop the WebUI already runs in. The first door (127.0.0.1) stays as it
is, so nothing changes on this PC and no restart is needed to open or close it.

Nothing is tunnelled and nothing is downloaded: Gradio's --share runs frpc, a
reverse proxy that antivirus programs flag. From outside the house this is
meant to be reached through a private network such as Tailscale, whose
addresses are listed like the others.

What the door checks:
- the client's address: only private networks and Tailscale's range get an
  answer, so a port forwarded on the router by mistake does not expose it;
- a password (scrypt), slowed down after wrong tries; then a cookie, which
  only its hash is kept of;
- the Origin of anything that writes, so other sites cannot use the cookie;
- installing extensions is switched off while it is open, as --listen does.
The door is set up from this PC only (see `is_local`).
"""
import asyncio
import hashlib
import hmac
import ipaddress
import json
import os
import re
import secrets
import socket
import threading
import time
from urllib.parse import urlsplit

from scripts.lib.lobe_log import LobeLog
from scripts.lib.store import DATA_FOLDER, _atomic_write_json, _read_json

CONFIG_FILE = DATA_FOLDER / "remote.json"
COOKIE = "lobe_remote"
SESSION_SECONDS = 30 * 24 * 3600
MAX_SESSIONS = 20
PAIR_SECONDS = 5 * 60
MIN_PASSWORD = 8
FREE_TRIES = 5                       # wrong passwords from one address before it has to wait
TAILSCALE = ipaddress.ip_network("100.64.0.0/10")
# adapters of virtual machines and containers: reachable from this PC only
VIRTUAL = re.compile(r"vethernet|wsl|virtualbox|vmware|vmnet|docker|^br-|^veth|virbr|hyper-v|loopback", re.I)

_lock = threading.RLock()
_config = None
_server = None                       # the uvicorn server while the door is open
_loop = None
_app = None
_error = ""
_extension_access = None             # what the WebUI had, while the door overrides it
_pairs = {}                          # one-time codes of the QR code -> when they end
_tries = {}                          # address -> [wrong tries, wait until]


# ------------------------------------------------------------------ settings

def _load():
    global _config
    if _config is None:
        data = _read_json(CONFIG_FILE, {})
        _config = data if isinstance(data, dict) else {}
        _config.setdefault("enabled", False)
        _config.setdefault("port", 0)
        _config.setdefault("sessions", [])
    return _config


def _save():
    _atomic_write_json(CONFIG_FILE, _config)
    try:
        os.chmod(CONFIG_FILE, 0o600)
    except OSError:
        pass


def _scrypt(password, salt):
    return hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2 ** 14, r=8, p=1, dklen=32).hex()


def _set_password(password):
    salt = secrets.token_bytes(16)
    _config["salt"] = salt.hex()
    _config["hash"] = _scrypt(password, salt)
    _config["sessions"] = []         # a new password signs every device out
    _pairs.clear()


def _check_password(password):
    config = _load()
    if not config.get("hash") or len(password) > 1024:
        return False
    return hmac.compare_digest(_scrypt(password, bytes.fromhex(config["salt"])), config["hash"])


# ------------------------------------------------------------------ sessions

def _digest(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _device(agent):
    system = next((name for key, name in (
        ("iPhone", "iPhone"), ("iPad", "iPad"), ("Android", "Android"), ("Windows", "Windows"),
        ("Macintosh", "Mac"), ("CrOS", "ChromeOS"), ("Linux", "Linux"),
    ) if key in agent), "")
    browser = next((name for key, name in (
        ("Edg", "Edge"), ("SamsungBrowser", "Samsung Internet"), ("Firefox", "Firefox"), ("FxiOS", "Firefox"),
        ("CriOS", "Chrome"), ("Chrome", "Chrome"), ("Safari", "Safari"),
    ) if key in agent), "")
    return " · ".join(part for part in (system, browser) if part) or "Unknown device"


def _new_session(agent, address):
    token = secrets.token_urlsafe(32)
    now = time.time()
    with _lock:
        sessions = [s for s in _load()["sessions"] if s["seen"] + SESSION_SECONDS > now]
        sessions.append({
            "address": address, "device": _device(agent), "hash": _digest(token),
            "id": secrets.token_hex(6), "seen": now,
        })
        _config["sessions"] = sessions[-MAX_SESSIONS:]
        _save()
    return token


def _session(token):
    if not token:
        return None
    digest = _digest(token)
    now = time.time()
    with _lock:
        for session in _load()["sessions"]:
            if hmac.compare_digest(session["hash"], digest) and session["seen"] + SESSION_SECONDS > now:
                if now - session["seen"] > 600:
                    session["seen"] = now
                    _save()
                return session
    return None


def _wait(address):
    return max(0, int(_tries.get(address, (0, 0))[1] - time.time() + 0.999))


def _wrong(address):
    if len(_tries) > 1000:
        _tries.clear()
    count = _tries.get(address, (0, 0))[0] + 1
    pause = min(900, 30 * 2 ** (count - FREE_TRIES)) if count >= FREE_TRIES else 0
    _tries[address] = (count, time.time() + pause)


def pair():
    """A code for the QR code: signs one device in, once, within five minutes."""
    now = time.time()
    with _lock:
        for code in [c for c, end in _pairs.items() if end < now]:
            del _pairs[code]
        code = secrets.token_urlsafe(24)
        _pairs[code] = now + PAIR_SECONDS
    return {"code": code, "seconds": PAIR_SECONDS}


# ---------------------------------------------------------------- the network

def _ip(text):
    try:
        address = ipaddress.ip_address((text or "").split("%")[0])
    except ValueError:
        return None
    return getattr(address, "ipv4_mapped", None) or address


def _allowed(text):
    address = _ip(text)
    if address is None:
        return False
    return address.is_loopback or address.is_private or (address.version == 4 and address in TAILSCALE)


def _route_ip():
    """The address this PC uses towards other networks. Connecting a UDP socket sends nothing."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
            probe.connect(("10.255.255.255", 1))
            return probe.getsockname()[0]
    except OSError:
        return ""


def addresses():
    """[{ip, kind: 'lan' | 'tailscale', name}], the likeliest first."""
    main = _route_ip()
    found = []
    try:
        import psutil
        up = {name for name, stat in psutil.net_if_stats().items() if stat.isup}
        for name, entries in psutil.net_if_addrs().items():
            if name not in up:
                continue
            for entry in entries:
                if entry.family != socket.AF_INET:
                    continue
                address = _ip(entry.address)
                if address is None or address.is_loopback or address.is_link_local or not _allowed(entry.address):
                    continue
                kind = "tailscale" if address in TAILSCALE else "lan"
                if kind == "lan" and VIRTUAL.search(name) and entry.address != main:
                    continue
                found.append({"ip": entry.address, "kind": kind, "name": name})
    except Exception as e:
        LobeLog.debug(f"remote: could not list the network adapters: {e}")
    if not found and main and _allowed(main) and not _ip(main).is_loopback:
        found.append({"ip": main, "kind": "lan", "name": ""})
    return sorted(found, key=lambda a: (a["kind"] != "lan", a["ip"] != main))


def is_local(request):
    """Whether a request comes from this PC's own browser, on the WebUI's own door.

    The Host check keeps out other names that lead here (a --share link, DNS
    rebinding); the header, which a page of another site cannot send, keeps
    out forged requests.
    """
    if request.scope.get("lobe_remote"):
        return False
    client = _ip(request.client.host if request.client else "")
    if client is None or not client.is_loopback or request.headers.get("x-forwarded-for"):
        return False
    host = urlsplit("//" + request.headers.get("host", "")).hostname or ""
    if host != "localhost":
        address = _ip(host)
        if address is None or not address.is_loopback:
            return False
    return request.method == "GET" or request.headers.get("x-lobe") == "1"


# ------------------------------------------------------------------- the door

PAGE = """<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Stable Diffusion</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:20px;
background:#0b0b0d;color:#f4f4f5;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
form{width:100%;max-width:360px;padding:28px 24px;border:1px solid #2a2a2e;border-radius:16px;background:#151517}
h1{margin:0 0 4px;font-size:20px}p{margin:0 0 20px;color:#a1a1aa;font-size:14px}
label{display:block;margin-bottom:6px;font-size:14px}
input,button{width:100%;height:48px;border-radius:10px;font:inherit}
input{padding:0 14px;border:1px solid #3f3f46;background:#0b0b0d;color:inherit}
input:focus{outline:2px solid #fff;outline-offset:1px}
button{margin-top:14px;border:0;background:#fff;color:#000;font-weight:600;cursor:pointer}button:disabled{opacity:.5}
#e{min-height:21px;margin:12px 0 0;color:#ff8080}
@media(prefers-color-scheme:light){body{background:#f4f4f5;color:#111}form{background:#fff;border-color:#e4e4e7}
p{color:#52525b}input{background:#fff;border-color:#d4d4d8}input:focus{outline-color:#111}button{background:#111;color:#fff}#e{color:#c02626}}
</style></head><body><form id="f"><h1>Stable Diffusion</h1><p id="t">Enter the password set in Theme Settings &rarr; Remote.</p>
<input type="text" name="username" value="webui" autocomplete="username" hidden>
<label for="p">Password</label><input id="p" type="password" autocomplete="current-password" required autofocus>
<button id="b">Sign in</button><p id="e" role="alert"></p></form><script>
var f=document.getElementById('f'),p=document.getElementById('p'),b=document.getElementById('b'),e=document.getElementById('e');
function send(body){b.disabled=true;e.textContent='';return fetch('/lobe-remote/login',{method:'POST',headers:{'Content-Type':'application/json'},
body:JSON.stringify(body)}).then(function(r){return r.json().then(function(d){if(r.ok){location.replace('/');return}
b.disabled=false;e.textContent=d.error;p.select()})}).catch(function(){b.disabled=false;e.textContent='The WebUI did not answer. Is it still running?'})}
f.onsubmit=function(v){v.preventDefault();send({password:p.value})};
function code(){var c=location.hash.slice(1);if(c){history.replaceState(null,'',location.pathname);send({code:c})}}
code();addEventListener('hashchange',code);
</script></body></html>"""


class Door:
    """The app as other machines see it: the login first, then the same app."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] not in ("http", "websocket"):
            return
        from starlette.requests import HTTPConnection
        from starlette.responses import HTMLResponse, JSONResponse, RedirectResponse

        connection = HTTPConnection(scope)
        address = scope["client"][0] if scope.get("client") else ""
        web = scope["type"] == "http"
        method = scope.get("method", "GET")
        path = scope["path"]

        async def refuse(response):
            if web:
                response.headers["Cache-Control"] = "no-store"
                await response(scope, receive, send)
            else:
                await receive()
                await send({"type": "websocket.close", "code": 1008})

        if not _allowed(address):
            return await refuse(JSONResponse({"error": "Not from this network."}, 403))
        origin = connection.headers.get("origin")
        if (not web or method not in ("GET", "HEAD")) and origin and \
                urlsplit(origin).netloc != connection.headers.get("host"):
            return await refuse(JSONResponse({"error": "Wrong origin."}, 403))

        if web and path == "/lobe-remote/login":
            if method == "POST":
                return await refuse(await self.login(scope, receive, address))
            page = HTMLResponse(PAGE)
            page.headers["Content-Security-Policy"] = "frame-ancestors 'none'"
            page.headers["Referrer-Policy"] = "no-referrer"
            return await refuse(page)

        session = _session(connection.cookies.get(COOKIE))
        if session is None:
            if web and method == "GET" and "text/html" in connection.headers.get("accept", ""):
                return await refuse(RedirectResponse("/lobe-remote/login", 303))
            return await refuse(JSONResponse({"error": "Sign in first."}, 401))

        if web and path == "/lobe-remote/logout" and method == "POST":
            forget(session["id"])
            response = JSONResponse({"ok": True})
            response.delete_cookie(COOKIE)
            return await refuse(response)
        if path == "/lobe/remote" or path.startswith("/lobe/remote/"):
            if web and method == "GET" and path == "/lobe/remote":
                return await refuse(JSONResponse({"remote": True}))
            return await refuse(JSONResponse({"error": "Only from the PC that runs the WebUI."}, 403))

        await self.app({**scope, "lobe_remote": True}, receive, send)

    async def login(self, scope, receive, address):
        from starlette.requests import Request
        from starlette.responses import JSONResponse

        wait = _wait(address)
        if wait:
            return JSONResponse({"error": f"Too many wrong tries. Try again in {wait} s."}, 429)
        request = Request(scope, receive)
        body = b""
        async for chunk in request.stream():
            body += chunk
            if len(body) > 8192:
                return JSONResponse({"error": "Too large."}, 413)
        try:
            data = json.loads(body)
            code, password = str(data.get("code") or ""), str(data.get("password") or "")
        except (ValueError, AttributeError):
            return JSONResponse({"error": "Bad request."}, 400)

        if code:
            with _lock:
                good = _pairs.pop(code, 0) > time.time()
            message = "This QR code was used or is over 5 minutes old. Type the password, or make a new code."
        else:
            # looked at again and counted before the slow check, so that parallel tries do not slip past
            if _wait(address):
                return JSONResponse({"error": "Too many wrong tries. Try again later."}, 429)
            _wrong(address)
            good = await asyncio.get_running_loop().run_in_executor(None, _check_password, password)
            message = "Wrong password."
        if not good:
            if code:
                _wrong(address)
            return JSONResponse({"error": message}, 401)
        _tries.pop(address, None)
        token = _new_session(request.headers.get("user-agent", ""), address)
        LobeLog.info(f"remote: {address} signed in")
        response = JSONResponse({"ok": True})
        response.set_cookie(COOKIE, token, max_age=SESSION_SECONDS, httponly=True, samesite="lax",
                            secure=scope.get("scheme") == "https")
        return response


# ------------------------------------------------------------- open and close

def _options():
    from modules.shared_cmd_options import cmd_opts
    return cmd_opts


def _tls():
    options = _options()
    key, cert = getattr(options, "tls_keyfile", None), getattr(options, "tls_certfile", None)
    return {"ssl_keyfile": key, "ssl_certfile": cert} if key and cert else {}


def main_port():
    try:
        from modules import shared
        return int(getattr(shared.demo, "server_port", 0) or 0) or 7860
    except Exception:
        return 7860


def port():
    return int(_load()["port"]) or main_port() + 100


def _block_extensions(block):
    """As --listen does: whoever is let in from outside must not install code here."""
    global _extension_access
    options = _options()
    if block and _extension_access is None and not getattr(options, "enable_insecure_extension_access", False):
        _extension_access = bool(getattr(options, "disable_extension_access", False))
        options.disable_extension_access = True
    elif not block and _extension_access is not None:
        options.disable_extension_access = _extension_access
        _extension_access = None


def _bind(number):
    sock = _Listener(socket.AF_INET, socket.SOCK_STREAM)
    try:
        if os.name == "nt":
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        else:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        sock.bind(("0.0.0.0", number))
    except OSError:
        sock.close()
        raise
    sock.setblocking(False)
    return sock


class _Listener(socket.socket):
    """
    The listening socket, which only its owner may close. On Windows, asyncio
    closes it for good when one client is gone before its connection is accepted
    (WinError 64: a phone that loses the Wi-Fi or falls asleep). The devices
    already connected go on, and nobody else gets in until the door is opened again.
    """
    owner = None                     # the uvicorn server, once it listens
    lost = False

    def close(self):
        if self.owner is not None and not self.owner.should_exit:
            self.lost = True
        else:
            super().close()


async def _keep_listening(server, sock):
    """Goes on accepting after asyncio gave up on the socket (see _Listener)."""
    failed = False
    while not server.should_exit:
        await asyncio.sleep(0.5)
        if not sock.lost or not server.started or server.should_exit:
            continue
        sock.lost = False
        try:
            await server.startup(sockets=[sock])
            failed = False
            LobeLog.info("remote: a device was gone before it was let in, listening again")
        except (Exception, SystemExit) as e:
            sock.lost = True
            if not failed:
                LobeLog.error(f"remote: cannot listen again yet: {type(e).__name__}: {e}")
            failed = True


async def _serve(server, sock):
    global _server, _error
    sock.owner = server
    watch = asyncio.ensure_future(_keep_listening(server, sock))
    try:
        await server.serve(sockets=[sock])
    except asyncio.CancelledError:
        raise
    except BaseException as e:       # uvicorn ends a failed start with SystemExit: not in the WebUI's loop
        _error = f"{type(e).__name__}: {e}"
        LobeLog.error(f"remote: the server stopped: {_error}")
    finally:
        watch.cancel()
        sock.owner = None
        sock.close()
        with _lock:
            if _server is server:
                _server = None
                _block_extensions(False)


def _find_loop():
    """The event loop of the WebUI's own server: Gradio's queue belongs to it."""
    if _loop is not None:
        return _loop
    from modules import shared
    server = getattr(shared.demo, "server", None)
    for entry in getattr(server, "servers", None) or []:
        return entry.get_loop()
    return None


def start():
    """Opens the door. Returns '' or what went wrong."""
    global _server, _error
    with _lock:
        if _server is not None:
            return ""
        if not _load().get("hash"):
            _error = "Set a password first."
            return _error
        loop = _find_loop()
        if loop is None or _app is None:
            _error = "The WebUI's own server was not found."
            return _error
        number = port()
        try:
            sock = _bind(number)
        except (OSError, OverflowError) as e:
            _error = f"Port {number} cannot be used: {e}"
            LobeLog.error(f"remote: {_error}")
            return _error
        import uvicorn
        _server = uvicorn.Server(uvicorn.Config(
            Door(_app), lifespan="off", log_config=None, log_level="warning", proxy_headers=False,
            server_header=False, timeout_graceful_shutdown=2,
            # uvicorn's 5 s closes connections just as a page's next request sets out on them, and over
            # Wi-Fi every new one costs a round trip or more
            timeout_keep_alive=75, **_tls(),
        ))
        _error = ""
        _block_extensions(True)
        asyncio.run_coroutine_threadsafe(_serve(_server, sock), loop)
        LobeLog.info(f"remote: open on port {number}, password required")
        return ""


def stop():
    global _server
    with _lock:
        server, _server = _server, None
        _block_extensions(False)
        if server is not None:
            server.should_exit = True
            LobeLog.info("remote: closed")
    return server


async def _closed(server):
    """Until the port is free again, so that it can be opened on the same one."""
    for _ in range(80):
        if server is None or not getattr(server, "servers", None) or not any(s.sockets for s in server.servers):
            break
        await asyncio.sleep(0.05)


def install(app):
    """At each start of the UI. `app` is new after "Reload UI", and so is its loop."""
    global _app, _loop
    stop()
    _app, _loop = app, None
    try:
        if _load()["enabled"]:
            threading.Thread(target=start, daemon=True).start()
    except Exception as e:
        LobeLog.error(f"remote: {e}")


# ------------------------------------------------------------------ for the UI

def forget(session_id=None):
    with _lock:
        _load()["sessions"] = [s for s in _config["sessions"] if session_id and s["id"] != session_id]
        _save()


def state(local=True):
    if not local:
        return {"manageable": False, "remote": False}
    config = _load()
    options = _options()
    scheme = "https" if _tls() else "http"
    number = port()
    return {
        "addresses": [{**a, "url": f"{scheme}://{a['ip']}:{number}"} for a in addresses()],
        "devices": sorted(
            ({key: s[key] for key in ("address", "device", "id", "seen")} for s in config["sessions"]),
            key=lambda s: -s["seen"]),
        "enabled": bool(config["enabled"]),
        "error": _error,
        "hasPassword": bool(config.get("hash")),
        "manageable": True,
        # the WebUI's own door is open too, and has no password
        "openWithoutPassword": bool(
            (getattr(options, "listen", False) or getattr(options, "share", False) or getattr(options, "server_name", None))
            and not (getattr(options, "gradio_auth", None) or getattr(options, "gradio_auth_path", None))),
        "port": number,
        "remote": False,
        "running": _server is not None,
        "windows": os.name == "nt",
    }


async def change(data):
    """Applies {enabled, port, password} and returns the new state, or raises ValueError."""
    global _loop, _error
    _loop = asyncio.get_running_loop()
    config = _load()
    password = data.get("password")
    number = data.get("port", None)
    enabled = bool(data.get("enabled", config["enabled"]))
    if password is not None and (not isinstance(password, str) or not MIN_PASSWORD <= len(password) <= 256):
        raise ValueError(f"The password needs at least {MIN_PASSWORD} characters.")
    if number is not None:
        if isinstance(number, bool) or not isinstance(number, int) or not 1024 <= number <= 65535:
            raise ValueError("The port must be from 1024 to 65535.")
        if number == main_port():
            raise ValueError("That is the port of the WebUI itself.")
    if enabled and not password and not config.get("hash"):
        raise ValueError("Set a password first.")

    moved = number is not None and number != port()
    with _lock:
        if password:
            _set_password(password)
        if number is not None:
            config["port"] = number
        config["enabled"] = enabled
        _save()
    if not enabled or moved:
        await _closed(stop())
        _error = ""
    if enabled:
        start()
    return state()
