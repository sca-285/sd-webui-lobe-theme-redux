import json
import mimetypes
from pathlib import Path

from fastapi import FastAPI, Response, Request
from fastapi.responses import FileResponse, JSONResponse

from scripts.lib.config import LobeConfig
from scripts.lib.package import LobePackage
from scripts.lib.prompt import LobePrompt
from scripts.lib.locale import LobeLocale
from scripts.lib.lobe_log import LobeLog
from scripts.lib.store import LobeStore
from scripts.lib import choices, images, jobs, lineage, loras, pause, remote, system

ASSETS_FOLDER = (Path(__file__).parent.parent.parent / "assets").resolve()
# not every Python registers these, and browsers want the right type for fonts
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("text/css", ".css")

class LobeApi:
    def __init__(self, config: LobeConfig, package: LobePackage, prompt:LobePrompt, locale: LobeLocale):
        self.package = package
        self.prompt = prompt
        self.config = config
        self.locale = locale
        self.store = LobeStore()

    def create_api_route(self, app: FastAPI):

        @app.get("/lobe/package")
        async def lobe_package_get():
            LobeLog.debug("lobe_package_get")

            if self.package.is_empty():
                return Response(content=self.package.json(), media_type="application/json", status_code=404)
            return Response(content=self.package.json(), media_type="application/json", status_code=200)

        @app.get("/lobe/prompt")
        async def lobe_prompt_get():
            LobeLog.debug("lobe_prompt_get")

            if self.prompt.is_empty():
                return Response(content=self.prompt.json(), media_type="application/json", status_code=404)
            return Response(content=self.prompt.json(), media_type="application/json", status_code=200)

        @app.get("/lobe/locales/{lng}")
        async def lobe_locale_get(lng: str):
            LobeLog.debug(f"lobe_locale_get: {lng}")

            language_data = self.locale.get_language_file(lng)

            return Response(content=json.dumps(language_data), media_type="application/json", status_code=200)

        @app.get("/lobe/config")
        async def lobe_config_get():
            LobeLog.debug("lobe_config_get")

            if self.config.is_empty():
                return Response(content=self.config.json(), media_type="application/json", status_code=404)
            return Response(content=self.config.json(), media_type="application/json", status_code=200)

        @app.post("/lobe/config")
        async def lobe_config_save(request: Request):
            LobeLog.debug("lobe_config_save")

            data = await request.json()
            self.config.save(data)
            return Response(
                content=json.dumps({"message": "Config saved successfully"}),
                media_type="application/json", status_code=200
            )

        @app.delete("/lobe/config")
        async def lobe_config_delete():
            LobeLog.debug("lobe_config_delete")

            self.config.delete()
            return Response(
                content=json.dumps({"message": "Config deleted successfully"}),
                media_type="application/json", status_code=200
            )

        # ---------------------------------------------------------- history

        @app.get("/lobe/history")
        async def lobe_history_list(offset: int = 0, limit: int = 200, q: str = "", tab: str = ""):
            return self.store.list_history(max(offset, 0), min(max(limit, 1), 1000), q, tab)

        @app.post("/lobe/history")
        async def lobe_history_add(request: Request):
            try:
                entry = self.store.add_history(await request.json())
            except (ValueError, TypeError) as e:
                return JSONResponse({"error": str(e)}, status_code=400)
            return entry

        @app.delete("/lobe/history/{entry_id}")
        async def lobe_history_delete(entry_id: str):
            return {"deleted": self.store.delete_history(entry_id)}

        @app.delete("/lobe/history")
        async def lobe_history_clear():
            return {"deleted": self.store.clear_history()}

        @app.get("/lobe/history/thumbs/{name}")
        async def lobe_history_thumb(name: str):
            path = self.store.thumb_path(name)
            if path is None:
                return JSONResponse({"error": "not found"}, status_code=404)
            return FileResponse(path, headers={"Cache-Control": "public, max-age=31536000, immutable"})

        @app.get("/lobe/image")
        def lobe_image(src: str = ""):
            path = images.resolve(src)
            if path is None:
                return JSONResponse({"error": "not found"}, status_code=404)
            return FileResponse(path, headers={"Cache-Control": "private, max-age=3600"})

        # ---------------------------------------------------------- jobs (the Lab)

        @app.get("/lobe/jobs")
        def lobe_jobs(after: int = 0):
            return JSONResponse(jobs.listing(after), headers={"Cache-Control": "no-store"})

        # `run` only makes the URL unique: numbers start over when the WebUI restarts
        @app.get("/lobe/jobs/{seq}/image/{index}")
        def lobe_job_image(seq: int, index: int, run: str = ""):
            path = jobs.image_path(seq, index)
            if path is None:
                return JSONResponse({"error": "not found"}, status_code=404)
            return FileResponse(path, headers={"Cache-Control": "private, max-age=3600"})

        @app.get("/lobe/jobs/{seq}/frame/{index}")
        def lobe_job_frame(seq: int, index: int, run: str = ""):
            data = jobs.frame(seq, index)
            if data is None:
                return JSONResponse({"error": "not found"}, status_code=404)
            return Response(content=data, media_type="image/jpeg", headers={"Cache-Control": "private, max-age=3600"})

        # ---------------------------------------------------------- lineage

        @app.get("/lobe/lineage")
        def lobe_lineage_recent(limit: int = 60):
            return JSONResponse(lineage.recent(limit), headers={"Cache-Control": "no-store"})

        @app.delete("/lobe/lineage")
        def lobe_lineage_clear():
            return {"deleted": lineage.clear()}

        @app.get("/lobe/lineage/{node_id}")
        def lobe_lineage_family(node_id: int):
            return JSONResponse(lineage.family(node_id), headers={"Cache-Control": "no-store"})

        @app.get("/lobe/lineage/{node_id}/thumb")
        def lobe_lineage_thumb(node_id: int):
            data = lineage.thumb(node_id)
            if data is None:
                return JSONResponse({"error": "not found"}, status_code=404)
            return Response(content=data, media_type="image/webp", headers={"Cache-Control": "private, max-age=86400"})

        @app.get("/lobe/lineage/{node_id}/image")
        def lobe_lineage_image(node_id: int):
            path = lineage.image_path(node_id)
            if path is None:
                return JSONResponse({"error": "not found"}, status_code=404)
            return FileResponse(path, headers={"Cache-Control": "private, max-age=3600"})

        # ---------------------------------------------------------- user data

        @app.get("/lobe/userdata/{key}")
        async def lobe_userdata_get(key: str):
            try:
                return {"value": self.store.get_userdata(key)}
            except ValueError as e:
                return JSONResponse({"error": str(e)}, status_code=400)

        @app.put("/lobe/userdata/{key}")
        async def lobe_userdata_set(key: str, request: Request):
            try:
                self.store.set_userdata(key, (await request.json()).get("value"))
            except (ValueError, TypeError, AttributeError) as e:
                return JSONResponse({"error": str(e)}, status_code=400)
            return {"ok": True}

        # ---------------------------------------------------------- models

        @app.get("/lobe/loras")
        def lobe_loras():
            return loras.list_loras()

        @app.get("/lobe/model")
        def lobe_model():
            return loras.current_model()

        @app.get("/lobe/state")
        def lobe_state():
            # sampling step of the running job, for the progress bar's "Step x/y"
            try:
                from modules import shared
                s = shared.state
                return {"step": int(getattr(s, "sampling_step", 0) or 0), "steps": int(getattr(s, "sampling_steps", 0) or 0),
                        "job_no": int(getattr(s, "job_no", 0) or 0), "job_count": int(getattr(s, "job_count", 0) or 0),
                        "paused": pause.is_paused()}
            except Exception:
                return {"step": 0, "steps": 0, "job_no": 0, "job_count": 0}

        # pause / continue the running generation (scripts/lib/pause.py)
        @app.get("/lobe/pause")
        def lobe_pause_get():
            return pause.status()

        @app.post("/lobe/pause")
        async def lobe_pause_set(request: Request):
            try:
                body = await request.json()
            except Exception:
                body = {}
            want = bool(body.get("paused", not pause.is_paused())) if isinstance(body, dict) else not pause.is_paused()
            ok = pause.pause() if want else (pause.resume() or True)
            return {**pause.status(), "ok": bool(ok)}

        # ----------------------------------------- use from other machines
        # `remote.is_local`: only this PC's own browser may see or change it

        @app.get("/lobe/remote")
        def lobe_remote(request: Request):
            return remote.state(remote.is_local(request))

        @app.post("/lobe/remote")
        async def lobe_remote_change(request: Request):
            if not remote.is_local(request):
                return JSONResponse({"error": "Only from the PC that runs the WebUI."}, 403)
            try:
                return await remote.change(await request.json())
            except ValueError as e:
                return JSONResponse({"error": str(e)}, 400)

        @app.post("/lobe/remote/pair")
        def lobe_remote_pair(request: Request):
            if not remote.is_local(request):
                return JSONResponse({"error": "Only from the PC that runs the WebUI."}, 403)
            return remote.pair()

        @app.delete("/lobe/remote/devices")
        def lobe_remote_forget(request: Request, id: str = ""):
            if not remote.is_local(request):
                return JSONResponse({"error": "Only from the PC that runs the WebUI."}, 403)
            remote.forget(id or None)
            return remote.state()

        @app.get("/lobe/system")
        def lobe_system():
            return system.stats()

        @app.get("/lobe/choices")
        def lobe_choices():
            return choices.choices()

        # ---------------------------------------------------------- local assets

        @app.get("/lobe/assets/{path:path}")
        async def lobe_assets(path: str):
            target = (ASSETS_FOLDER / path).resolve()
            if ASSETS_FOLDER not in target.parents or not target.is_file():
                return JSONResponse({"error": "not found"}, status_code=404)
            return FileResponse(target, headers={"Cache-Control": "public, max-age=86400"})
