"""Pause and continue a running generation.

None of the supported WebUIs can pause a job, but all of them write
``shared.state.sampling_step`` from the sampling thread once per step: the
k-diffusion and timestep samplers in ``callback_state``, reForge's native
(ComfyUI) sampler in its step callback. The theme turns that attribute into a
property whose setter waits while the job is paused, so the sampler stops
between two steps and goes on from the same step, with the same latent, when
it is continued. Nothing else is patched and no sampler is touched.

Interrupt and Skip still work while paused: they end the wait, and the
sampler's own check right after the step raises as usual. A new job, the end
of a job and an interrupt all clear the pause. The paused time is taken off
``state.time_start`` on continue, so the WebUI's ETA does not count it.

The model and the latent stay in VRAM while paused.
"""

import threading
import time

from scripts.lib.lobe_log import LobeLog

_lock = threading.Lock()
_resume = threading.Event()
_resume.set()
_paused_at = 0.0
_installed = False
_STEP = "_lobe_sampling_step"


def _state():
    from modules import shared

    return shared.state


def is_paused() -> bool:
    return not _resume.is_set()


def _stopped(state) -> bool:
    return bool(getattr(state, "interrupted", False) or getattr(state, "skipped", False))


def _wait(state):
    # sampling thread: hold here, waking up now and then to see Interrupt / Skip
    while not _resume.wait(0.2):
        if _stopped(state):
            resume()
            return


def _get_step(self):
    return self.__dict__.get(_STEP, 0)


def _set_step(self, value):
    self.__dict__[_STEP] = value
    # 0 is written by begin(), end() and at the start of a pass, also from other threads: never hold those
    if value and is_paused() and not _stopped(self):
        _wait(self)


def _wrap_reset(cls, name):
    original = getattr(cls, name, None)
    if not callable(original):
        return

    def wrapper(self, *args, **kwargs):
        try:
            return original(self, *args, **kwargs)
        finally:
            # after the original, so a waiting sampler wakes to the interrupted / skipped flag
            resume()

    wrapper.__name__ = name
    wrapper.__wrapped__ = original
    setattr(cls, name, wrapper)


def install() -> bool:
    """Make ``state.sampling_step`` pausable. Safe to call more than once."""
    global _installed
    if _installed:
        return True
    try:
        state = _state()
        cls = type(state)
        current = state.__dict__.get("sampling_step", getattr(cls, "sampling_step", 0))
        state.__dict__.pop("sampling_step", None)
        state.__dict__[_STEP] = current
        cls.sampling_step = property(_get_step, _set_step)
        # a new or finished job, and Interrupt / Skip, never stay paused
        for name in ("begin", "end", "interrupt", "skip"):
            _wrap_reset(cls, name)
        _installed = True
        return True
    except Exception as e:  # noqa: BLE001 - the theme must load whatever the host
        LobeLog.error(f"pause: cannot install ({e})")
        return False


def pause() -> bool:
    global _paused_at
    if not install():
        return False
    state = _state()
    if not getattr(state, "job", "") and not getattr(state, "job_count", 0):
        return False
    with _lock:
        if _resume.is_set():
            _paused_at = time.time()
            _resume.clear()
    return True


def resume() -> bool:
    global _paused_at
    with _lock:
        if _resume.is_set():
            return False
        if _paused_at:
            try:
                state = _state()
                if getattr(state, "time_start", None):
                    state.time_start += time.time() - _paused_at
            except Exception:  # noqa: BLE001
                pass
        _paused_at = 0.0
        _resume.set()
    return True


def status() -> dict:
    return {"paused": is_paused(), "since": _paused_at or None, "available": _installed}
