"""
Serve a generated image by the URL the gallery showed it under, for the theme's
own viewers (A/B compare): `/file=...` (Gradio 3/4) or `/gradio_api/file=...`
(Gradio 6), with the WebUI's own origin or another one. Gradio may refuse a
file it did not hand out in this session, so the theme reads it from disk
itself, but only images inside the WebUI's folders or its output folders.
"""
import os
import tempfile
from pathlib import Path
from urllib.parse import unquote, urlsplit

IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".bmp"}


def _roots():
    roots = set()
    try:
        from modules import paths, shared

        roots.add(paths.data_path)
        roots.add(paths.script_path)
        for key, value in shared.opts.data.items():
            if key.startswith("outdir_") and isinstance(value, str) and value.strip():
                roots.add(value)
        for value in getattr(shared.cmd_opts, "gradio_allowed_path", None) or []:
            roots.add(value)
    except Exception:
        pass
    roots.add(tempfile.gettempdir())
    out = []
    for r in roots:
        try:
            out.append(Path(r).resolve())
        except Exception:
            pass
    return out


def allowed(path):
    """`path` if it is an image inside one of the folders the theme may serve from, else None."""
    try:
        file = Path(path).resolve()
    except Exception:
        return None
    if file.suffix.lower() not in IMAGE_SUFFIXES or not file.is_file():
        return None
    for root in _roots():
        try:
            file.relative_to(root)
            return file
        except ValueError:
            continue
    return None


def resolve(src: str):
    """The image file a gallery URL points at, or None if it is not one the theme may serve."""
    if not src:
        return None
    path = unquote(urlsplit(src).path) if "://" in src else unquote(src.split("?", 1)[0])
    marker = path.find("file=")
    if marker < 0:
        return None
    raw = path[marker + 5 :]
    # "/C:/..." from a URL path on Windows
    if os.name == "nt" and len(raw) > 2 and raw[0] == "/" and raw[2] == ":":
        raw = raw[1:]
    try:
        file = Path(raw).resolve()
    except Exception:
        return None
    return allowed(file)
