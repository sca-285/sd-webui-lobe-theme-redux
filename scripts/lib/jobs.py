"""What each generation did, recorded on the server, for the Lab (A/B compare,
timelapse, variant queue).

The Lab used to read all of this from the page: when a job starts and ends,
the infotext under the gallery, the gallery's images, the live preview being
shown. Any extension, option or Gradio version that changes the page could
break it. The WebUI's own job bookkeeping is the same on every supported host:
``modules.call_queue`` calls ``progress.add_task_to_queue``, ``start_task``,
``record_results`` and ``finish_task`` for each job, and every live preview
goes through ``shared.state.assign_current_image``. Those five are wrapped
here; each wrapper calls the original first and never lets an error of its own
reach the job.
"""
import html
import io
import json
import os
import re
import sys
import tempfile
import threading
import time
from collections import OrderedDict
from pathlib import Path

from scripts.lib import images, lineage
from scripts.lib.lobe_log import LobeLog

MAX_JOBS = 30
MAX_IMAGES = 16
MAX_FRAMES = 300
FRAME_SIDE = 1024

_lock = threading.RLock()
_jobs: "OrderedDict[str, dict]" = OrderedDict()
_current = None
_seq = 0
_installed = False
_folder = None
# tells one run of the WebUI from the next in the image URLs
RUN = f"{int(time.time()):x}"
_STEPS = re.compile(r"(^|\n|,\s*)Steps:\s*\d")


def _temp_folder() -> Path:
    global _folder
    if _folder is None:
        # removed with the process's other leftovers by the system; one folder per run
        _folder = tempfile.TemporaryDirectory(prefix="lobe-lab-", ignore_cleanup_errors=True)
    return Path(_folder.name)


def _delete_files(job: dict):
    for path in job["temp"]:
        try:
            os.remove(path)
        except OSError:
            pass


def _job(task_id: str) -> dict:
    global _seq
    job = _jobs.get(task_id)
    if job is None:
        _seq += 1
        job = {
            "id": task_id, "seq": _seq, "status": "queued", "error": "", "infotext": "",
            "time": time.time() * 1000, "images": [], "frames": [], "temp": [], "last": None,
        }
        _jobs[task_id] = job
        while len(_jobs) > MAX_JOBS:
            oldest = next(iter(_jobs))
            if oldest == _current:
                break
            _delete_files(_jobs.pop(oldest))
    return job


# ---------------------------------------------------------------- the hooks

def _on_queued(task_id):
    if task_id:
        with _lock:
            _job(str(task_id))


def _on_started(task_id):
    global _current
    if task_id:
        with _lock:
            _job(str(task_id))["status"] = "running"
            _current = str(task_id)
        lineage.reset()


def _on_preview(image):
    with _lock:
        job = _jobs.get(_current) if _current else None
        if job is None or image is None or image is job["last"] or len(job["frames"]) >= MAX_FRAMES:
            return
        job["last"] = image
    frame = image.convert("RGB")
    if max(frame.size) > FRAME_SIDE:
        frame.thumbnail((FRAME_SIDE, FRAME_SIDE))
    data = io.BytesIO()
    frame.save(data, format="JPEG", quality=88)
    with _lock:
        job["frames"].append(data.getvalue())


def _result_parts(result):
    """The gallery's items and the generation info, wherever this host puts them in its outputs."""
    gallery, info, text = [], {}, ""
    for value in result if isinstance(result, (list, tuple)) else ():
        if isinstance(value, dict) and "value" in value:  # gr.update(value=...)
            value = value["value"]
        if isinstance(value, (list, tuple)) and value and not gallery:
            gallery = list(value)
        elif isinstance(value, str) and value.lstrip().startswith("{") and "infotexts" in value and not info:
            try:
                info = json.loads(value)
            except ValueError:
                pass
        elif isinstance(value, str) and not text and _STEPS.search(value):
            text = html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"<br\s*/?>\s*\n?", "\n", value))).strip()
    return gallery, info, text


def _store_image(job, index, item):
    """Where the image is on disk: the file the WebUI saved, or a copy when it saved none."""
    if isinstance(item, (list, tuple)) and item:  # (image, caption)
        item = item[0]
    if isinstance(item, dict):
        item = item.get("name") or item.get("path")
    if isinstance(item, (str, os.PathLike)):
        # a path can come back from the page (hires fix from the gallery): only the WebUI's own images
        path = images.allowed(str(item).rsplit("?", 1)[0])
        return str(path) if path else None
    if not hasattr(item, "save"):
        try:
            from PIL import Image

            item = Image.fromarray(item)
        except Exception:  # noqa: BLE001 - not an image
            return None
    saved = getattr(item, "already_saved_as", None)
    if saved and os.path.isfile(saved):
        return str(saved)
    path = _temp_folder() / f"{job['seq']}_{index}.png"
    item.save(path, format="PNG", compress_level=1)
    job["temp"].append(str(path))
    return str(path)


def _last_error() -> str:
    main_thread = sys.modules.get("modules_forge.main_thread")
    error = getattr(main_thread, "last_exception", None)
    if error is None:
        return ""
    if error == "OOM":  # Neo's own short form
        return "Out of memory (OOM)"
    return error if isinstance(error, str) else f"{type(error).__name__}: {error}"


def _on_results(task_id, result):
    with _lock:
        job = _jobs.get(str(task_id)) if task_id else None
    if job is None:
        return
    if result is None:
        job["error"] = _last_error() or "the WebUI returned no result"
        return
    gallery, info, text = _result_parts(result)
    infotexts = info.get("infotexts") or []
    first = info.get("index_of_first_image") or 0
    job["infotext"] = str(infotexts[first] if first < len(infotexts) else infotexts[0] if infotexts else text)
    # a grid comes first in the gallery: the images themselves are what one compares
    for index, item in enumerate(gallery[first:][:MAX_IMAGES] or gallery[:MAX_IMAGES]):
        path = _store_image(job, index, item)
        if path:
            position = first + index
            caption = infotexts[position] if position < len(infotexts) else job["infotext"]
            job["images"].append({"path": path, "infotext": str(caption or job["infotext"])})
    if not job["images"]:
        job["error"] = _last_error()
        return
    # what follows the images in the gallery (ControlNet maps, ...) has no infotext and no place in the lineage
    total = min(len(gallery) - first, len(infotexts) - first) if len(infotexts) > first else len(gallery) - first
    lineage.finished([{**i, "saved": i["path"] not in job["temp"]} for i in job["images"][:max(total, 0)]], total)


def _on_finished(task_id):
    global _current
    error = sys.exc_info()[1]  # finish_task runs in a `finally`: set when the job raised
    with _lock:
        job = _jobs.get(str(task_id)) if task_id else None
        if _current == str(task_id):
            _current = None
        if job is None:
            return
        if error is not None:
            job["error"] = f"{type(error).__name__}: {error}"
        job["last"] = None
        job["time"] = time.time() * 1000
        job["status"] = "error" if job["error"] else "done"


def _wrap(owner, name, after):
    original = getattr(owner, name, None)
    if not callable(original) or getattr(original, "__lobe__", False):
        return

    def wrapper(*args, **kwargs):
        value = original(*args, **kwargs)
        try:
            after(*args, **kwargs)
        except Exception as e:  # noqa: BLE001 - never break a job for the Lab
            LobeLog.error(f"jobs: {name}: {type(e).__name__}: {e}")
        return value

    wrapper.__name__ = name
    wrapper.__wrapped__ = original
    wrapper.__lobe__ = True
    setattr(owner, name, wrapper)


def install() -> bool:
    """Start recording. Safe to call more than once."""
    global _installed
    if _installed:
        return True
    try:
        from modules import progress, shared

        _wrap(progress, "add_task_to_queue", lambda task_id, *_a, **_k: _on_queued(task_id))
        _wrap(progress, "start_task", lambda task_id, *_a, **_k: _on_started(task_id))
        _wrap(progress, "record_results", lambda task_id, result, *_a, **_k: _on_results(task_id, result))
        _wrap(progress, "finish_task", lambda task_id, *_a, **_k: _on_finished(task_id))
        # the image as the state keeps it (converted for the preview format)
        _wrap(type(shared.state), "assign_current_image", lambda state, *_a, **_k: _on_preview(state.current_image))
        _installed = True
        return True
    except Exception as e:  # noqa: BLE001 - the theme must load whatever the host
        LobeLog.error(f"jobs: cannot install ({e})")
        return False


# ---------------------------------------------------------------- the routes

def _previews_on() -> bool:
    try:
        from modules import shared

        return bool(shared.opts.live_previews_enable) and getattr(shared.opts, "show_progress_every_n_steps", 1) != -1
    except Exception:  # noqa: BLE001
        return True


def _public(job: dict) -> dict:
    return {
        "id": job["id"], "seq": job["seq"], "status": job["status"], "error": job["error"],
        "infotext": job["infotext"], "time": job["time"], "frames": len(job["frames"]),
        "images": [{"infotext": i["infotext"]} for i in job["images"]],
    }


def listing(after: int = 0) -> dict:
    """The jobs since `after`, oldest first."""
    with _lock:
        return {
            "available": _installed, "previews": _previews_on(), "run": RUN, "seq": _seq,
            "jobs": [_public(j) for j in _jobs.values() if j["seq"] > after],
        }


def image_path(seq: int, index: int):
    with _lock:
        for job in _jobs.values():
            if job["seq"] == seq and 0 <= index < len(job["images"]):
                path = job["images"][index]["path"]
                return path if os.path.isfile(path) else None
    return None


def frame(seq: int, index: int):
    with _lock:
        for job in _jobs.values():
            if job["seq"] == seq and 0 <= index < len(job["frames"]):
                return job["frames"][index]
    return None
