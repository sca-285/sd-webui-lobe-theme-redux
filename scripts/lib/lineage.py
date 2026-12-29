"""Image lineage: which image each result was made from.

A result has a parent when it came out of img2img or inpaint, the Extras tab,
or hires fix run on a finished image. The parent is found by looking at the
picture that went in: a small fingerprint of it is compared with the
fingerprints of everything recorded before, so it does not matter whether it
was sent with a button, dragged in or opened from disk, or in which session.
An input nobody recorded (a photo, an older image) becomes a "source" node.

The records are in <extension>/lobe_data/lineage.sqlite3: a thumbnail, the
infotext and the file's path, never a copy of the image. All the work happens
on one background thread, after the job, so it never holds up a generation.
"""
import io
import queue
import sqlite3
import threading
import time

from scripts.lib import images
from scripts.lib.lobe_log import LobeLog
from scripts.lib.store import DATA_FOLDER

DATABASE = DATA_FOLDER / "lineage.sqlite3"
LIMIT = 4000            # oldest images are forgotten beyond this
THUMB_SIDE = 320
SIDE = 24               # the fingerprint: 24 x 24 RGB
TOLERANCE = 2.5         # mean difference per channel (0-255) that still is the same picture
MAX_INPUTS = 64

_lock = threading.RLock()        # what the running job was given
_inputs: list = []
_kind = None
_busy = None
_enabled = lambda: True          # noqa: E731 - replaced by install()
_work: "queue.Queue" = queue.Queue()
_worker = None
_db_lock = threading.RLock()
_db = None


# ------------------------------------------------------------- what went in

def _fingerprint(image) -> bytes:
    from PIL import Image

    return image.convert("RGB").resize((SIDE, SIDE), Image.BOX, reducing_gap=2.0).tobytes()


def _thumbnail(image) -> bytes:
    small = image.copy()
    small.thumbnail((THUMB_SIDE, THUMB_SIDE))
    data = io.BytesIO()
    small.convert("RGB").save(data, format="WEBP", quality=80)
    return data.getvalue()


def _describe(image) -> dict:
    return {"fp": _fingerprint(image), "size": image.size, "thumb": _thumbnail(image)}


def reset():
    """A job starts: forget the last one's inputs."""
    global _kind, _busy
    with _lock:
        _inputs.clear()
        _kind = _busy = None


def before(p):
    """A pass of the job starts. Passes inside it (ADetailer's inpaints) are not steps of their own."""
    global _kind, _busy
    if not _enabled():
        return
    with _lock:
        if _busy is not None:
            return
        _busy = id(p)
    first = getattr(p, "firstpass_image", None)
    init = getattr(p, "init_images", None) or []
    if first is not None:
        kind, image = "hires", first
    elif init and hasattr(init[0], "convert"):
        kind, image = "img2img", init[0]
    else:
        kind, image = "txt2img", None
    entry = _describe(image) if image is not None else None
    with _lock:
        _kind = _kind or kind
        if entry and len(_inputs) < MAX_INPUTS and not (_inputs and _inputs[-1]["fp"] == entry["fp"]):
            _inputs.append(entry)


def after(p):
    global _busy
    with _lock:
        if _busy == id(p):
            _busy = None


def extras(image):
    """The Extras tab is about to work on `image`."""
    global _kind
    if not _enabled() or image is None:
        return
    entry = _describe(image)
    with _lock:
        _kind = "extras"
        if len(_inputs) < MAX_INPUTS:
            _inputs.append(entry)


def finished(results: list, total: int):
    """The job's images are known: [{"path", "infotext", "saved"}]; `total` before any were left out."""
    with _lock:
        inputs, kind = list(_inputs), _kind
    if kind and results and _enabled():
        _work.put((kind, inputs, [dict(r) for r in results], total, time.time() * 1000))
        _start_worker()


# ------------------------------------------------------------- the records

def _open():
    global _db
    if _db is None:
        DATABASE.parent.mkdir(parents=True, exist_ok=True)
        _db = sqlite3.connect(DATABASE, check_same_thread=False)
        _db.execute(
            "CREATE TABLE IF NOT EXISTS nodes (id INTEGER PRIMARY KEY AUTOINCREMENT, time REAL, kind TEXT, path TEXT, "
            "infotext TEXT, width INTEGER, height INTEGER, parent INTEGER, fp BLOB, thumb BLOB)"
        )
        _db.execute("CREATE INDEX IF NOT EXISTS nodes_parent ON nodes(parent)")
        _db.commit()
    return _db


def _find(entry: dict):
    """The recorded image that is this picture, or None. Same shape, any size."""
    import numpy as np

    rows = _open().execute("SELECT id, width, height, fp FROM nodes ORDER BY id DESC").fetchall()
    w, h = entry["size"]
    rows = [r for r in rows if len(r[3]) == SIDE * SIDE * 3 and abs(r[1] * h - r[2] * w) <= 0.02 * r[2] * w]
    if not rows:
        return None
    known = np.frombuffer(b"".join(r[3] for r in rows), dtype=np.uint8).reshape(len(rows), -1).astype(np.int16)
    distance = np.abs(known - np.frombuffer(entry["fp"], dtype=np.uint8).astype(np.int16)).mean(axis=1)
    best = int(distance.argmin())  # the newest of equals: rows are newest first
    return rows[best][0] if distance[best] <= TOLERANCE else None


def _add(kind, entry, parent=None, path="", infotext="", when=None):
    cursor = _open().execute(
        "INSERT INTO nodes (time, kind, path, infotext, width, height, parent, fp, thumb) VALUES (?,?,?,?,?,?,?,?,?)",
        (when or time.time() * 1000, kind, path, infotext, *entry["size"], parent, entry["fp"], entry["thumb"]),
    )
    return cursor.lastrowid


def _parent_for(index: int, count: int, inputs: list):
    """Which input a result came from: all from the one, or as many each when there were several."""
    if len(inputs) == 1:
        return 0
    if inputs and count % len(inputs) == 0:
        return index // (count // len(inputs))
    return None


def _record(kind, inputs, results, total, when):
    from PIL import Image

    # read the results before the lock: big files take a moment
    entries = []
    for index, result in enumerate(results):
        try:
            with Image.open(result["path"]) as image:
                entries.append((index, result, _describe(image)))
        except Exception as e:  # noqa: BLE001 - moved or deleted meanwhile
            LobeLog.debug(f"lineage: {result['path']}: {e}")
    if not entries:
        return
    with _db_lock:
        parents = {}
        for index, result, entry in entries:
            which = _parent_for(index, total, inputs)
            parent = None
            if which is not None:
                if which not in parents:
                    found = _find(inputs[which])
                    parents[which] = found if found is not None else _add("source", inputs[which], when=when - 1)
                parent = parents[which]
            _add(kind, entry, parent, result["path"] if result.get("saved", True) else "", result.get("infotext", ""), when)
        db = _open()
        db.execute("DELETE FROM nodes WHERE id <= (SELECT MAX(id) FROM nodes) - ?", (LIMIT,))
        db.commit()


def _run():
    while True:
        job = _work.get()
        try:
            _record(*job)
        except Exception as e:  # noqa: BLE001 - only the lineage misses a job
            LobeLog.error(f"lineage: {type(e).__name__}: {e}")
        finally:
            _work.task_done()


def _start_worker():
    global _worker
    if _worker is None or not _worker.is_alive():
        _worker = threading.Thread(target=_run, name="lobe-lineage", daemon=True)
        _worker.start()


# ------------------------------------------------------------- the routes

_COLUMNS = "id, time, kind, path, infotext, width, height, parent"


def _public(row) -> dict:
    return {
        "id": row[0], "time": row[1], "kind": row[2], "file": images.allowed(row[3]) is not None if row[3] else False,
        "infotext": row[4], "width": row[5], "height": row[6], "parent": row[7],
    }


def recent(limit: int = 60) -> dict:
    """The newest results, and which of them belong to a family."""
    with _db_lock:
        rows = _open().execute(
            f"SELECT {_COLUMNS}, EXISTS(SELECT 1 FROM nodes c WHERE c.parent = nodes.id) FROM nodes "
            "WHERE kind != 'source' ORDER BY id DESC LIMIT ?", (max(1, min(limit, 300)),)).fetchall()
    return {"items": [{**_public(r), "related": bool(r[8]) or r[7] is not None} for r in rows]}


def family(node_id: int, limit: int = 300) -> dict:
    """The first ancestor of an image and everything that came from it."""
    with _db_lock:
        db = _open()
        root, seen = None, set()
        current = node_id
        while current is not None and current not in seen:
            row = db.execute(f"SELECT {_COLUMNS} FROM nodes WHERE id = ?", (current,)).fetchone()
            if row is None:
                break  # forgotten: the tree starts one later
            seen.add(current)
            root, current = row, row[7]
        if root is None:
            return {"items": []}
        items, level = [root], [root[0]]
        while level and len(items) < limit:
            marks = ",".join("?" * len(level))
            rows = db.execute(f"SELECT {_COLUMNS} FROM nodes WHERE parent IN ({marks}) ORDER BY id LIMIT ?",
                              (*level, limit - len(items))).fetchall()
            items += rows
            level = [r[0] for r in rows]
    result = [_public(r) for r in items]
    result[0]["parent"] = None
    return {"items": result}


def thumb(node_id: int):
    with _db_lock:
        row = _open().execute("SELECT thumb FROM nodes WHERE id = ?", (node_id,)).fetchone()
    return row[0] if row else None


def image_path(node_id: int):
    with _db_lock:
        row = _open().execute("SELECT path FROM nodes WHERE id = ?", (node_id,)).fetchone()
    return images.allowed(row[0]) if row and row[0] else None


def clear() -> int:
    """Forget everything. The images themselves are not touched."""
    with _db_lock:
        db = _open()
        count = db.execute("DELETE FROM nodes").rowcount
        db.commit()
        db.execute("VACUUM")
    return count


def install(enabled):
    """`enabled` tells, at each job, whether the theme's setting is on."""
    global _enabled
    _enabled = enabled
    try:
        from modules import scripts

        runner = type(scripts.scripts_postproc)
        original = runner.run
        if getattr(original, "__lobe__", False):
            return

        def run(self, pp, *args, **kwargs):
            try:
                extras(getattr(pp, "image", None))
            except Exception as e:  # noqa: BLE001 - never break Extras for this
                LobeLog.error(f"lineage: {type(e).__name__}: {e}")
            return original(self, pp, *args, **kwargs)

        run.__lobe__ = True
        run.__wrapped__ = original
        runner.run = run
    except Exception as e:  # noqa: BLE001 - the theme must load whatever the host
        LobeLog.error(f"lineage: cannot follow Extras ({e})")
