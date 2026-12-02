"""API web. Ejecutar:  python -m uvicorn app:app --port 8000"""
import json
import time
from collections import defaultdict, deque
from contextlib import closing
from typing import Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, field_validator

import chat
import config
import db

app = FastAPI(title="Asistente RAG Familias de Acogida")
_visitas: dict[str, deque] = defaultdict(deque)


def limitar(request: Request):
    """RNF-14: límite de consultas por IP y hora (en memoria)."""
    ip = request.client.host if request.client else "?"
    ahora, q = time.time(), _visitas[ip]
    while q and ahora - q[0] > 3600:
        q.popleft()
    if len(q) >= config.LIMITE_CONSULTAS_HORA:
        raise HTTPException(429, "Has hecho muchas consultas seguidas. Intenta de nuevo en un rato.")
    q.append(ahora)


class Msg(BaseModel):
    rol: str
    texto: str


class ChatIn(BaseModel):
    mensajes: list[Msg]
    perfil: dict | None = None


class FeedbackIn(BaseModel):
    util: bool
    motivo: Literal["No respondió mi duda", "Muy general", "Difícil de entender",
                    "Información incompleta", "Otro motivo"] | None = None
    categoria: str | None = None

    @field_validator("categoria")
    @classmethod
    def categoria_predefinida(cls, valor):
        if valor is not None and valor not in config.CATEGORIAS:
            raise ValueError("Categoría no reconocida")
        return valor


@app.post("/api/chat")
def api_chat(body: ChatIn, request: Request):
    limitar(request)
    msgs = [m.model_dump() for m in body.mensajes][-12:]
    if not msgs or msgs[-1]["rol"] != "usuario" or not msgs[-1]["texto"].strip():
        raise HTTPException(400, "Falta el mensaje")
    for m in msgs:
        m["texto"] = m["texto"][:2000]

    def sse():
        t0 = time.time()
        nivel = estado = None
        for ev in chat.responder(msgs, body.perfil):
            if ev["tipo"] == "meta":
                nivel = ev["nivel"]
            if ev["tipo"] == "fin":
                estado = ev["estado"]
            yield f"data: {json.dumps(ev, ensure_ascii=False)}\n\n"
        # RNF-18: el log técnico NO contiene el texto de los mensajes
        print(f"[chat] nivel={nivel} estado={estado} t={time.time()-t0:.1f}s")

    return StreamingResponse(sse(), media_type="text/event-stream", headers={"Cache-Control": "no-cache"})


@app.get("/api/canales")
def api_canales():
    """Funciona aunque el LLM esté caído (RNF-02)."""
    return sorted([c for c in config.cargar_canales() if "nombre" in c], key=lambda c: c["orden"])


@app.post("/api/puente")
def api_puente(body: ChatIn, request: Request):
    limitar(request)
    try:
        return {"borrador": chat.puente([m.model_dump() for m in body.mensajes])}
    except Exception:
        raise HTTPException(503, "No se pudo preparar el mensaje ahora.")


@app.post("/api/feedback")
def api_feedback(body: FeedbackIn):
    with closing(db.conectar()) as con, con:
        con.execute("INSERT INTO feedback (util, motivo, categoria) VALUES (?,?,?)",
                    (int(body.util), body.motivo, body.categoria))
    return {"ok": True}


@app.get("/api/estado")
def api_estado():
    con = db.conectar()
    return {"documentos": con.execute("SELECT COUNT(*) FROM documentos WHERE activo=1").fetchone()[0],
            "fragmentos": con.execute("SELECT COUNT(*) FROM fragmentos").fetchone()[0],
            "modelo": config.LLM_MODEL, "embeddings": config.EMBED_MODEL,
            "api_key": bool(config.GEMINI_API_KEY)}


WEB = config.BASE / "web"          # build de la interfaz UX/UI (React): ver README, "Interfaz"

if (WEB / "index.html").exists():
    app.mount("/assets", StaticFiles(directory=WEB / "assets"), name="assets")

    @app.get("/{ruta:path}")
    def spa(ruta: str):
        archivo = (WEB / ruta).resolve()
        if ruta and WEB.resolve() in archivo.parents and archivo.is_file():
            return FileResponse(archivo)
        return FileResponse(WEB / "index.html")
else:
    @app.get("/")
    def sin_interfaz():
        return {"error": "Falta compilar la interfaz. En la carpeta 'RAG Assistant for Foster Families UX_UI' ejecuta: "
                         "npm install && npm run build:rag"}
