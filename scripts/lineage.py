"""Tells the theme's image lineage what each generation starts from (scripts/lib/lineage.py)."""
from modules import scripts

from scripts.lib import lineage
from scripts.lib.lobe_log import LobeLog


class LobeLineage(scripts.Script):
    def title(self):
        return "Image lineage (Lobe Theme)"

    def show(self, is_img2img):
        return scripts.AlwaysVisible

    def process(self, p, *args):
        try:
            lineage.before(p)
        except Exception as e:  # noqa: BLE001 - never break a generation for this
            LobeLog.error(f"lineage: {type(e).__name__}: {e}")

    def postprocess(self, p, processed, *args):
        lineage.after(p)
