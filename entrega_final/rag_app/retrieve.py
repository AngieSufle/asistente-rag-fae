"""Recuperación híbrida: coseno (embeddings) + BM25 (palabras clave), fusionados con RRF."""
import re
import unicodedata

import numpy as np
from rank_bm25 import BM25Okapi

import config
import db
import llm

STOP = set("de la el en y a los las un una que por con para es se del al lo su sus mi me no si ya como mas muy pero".split())
_cache = {"n": -1}


def _tok(t: str) -> list[str]:
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return [w[:6] for w in re.findall(r"[a-z0-9]+", t) if len(w) > 2 and w not in STOP]  # "stemming" burdo


def _cargar():
    con = db.conectar()
    n = con.execute("SELECT COUNT(*) FROM fragmentos").fetchone()[0]
    v = con.execute("SELECT MAX(id)||'-'||SUM(d.activo) FROM fragmentos f JOIN documentos d USING(doc_id)").fetchone()[0]
    if _cache["n"] == (n, v):
        return
    rows = con.execute("""SELECT f.id, f.doc_id, f.posicion, f.seccion, f.pagina, f.texto, f.page_content, f.embedding,
                                 d.titulo, d.autores, d.anio, d.pais, d.categoria_id, d.prioridad, d.vigencia,
                                 d.nota_vigencia, d.url, d.activo, d.tipo_fuente
                          FROM fragmentos f JOIN documentos d USING(doc_id)""").fetchall()
    _cache["rows"] = [dict(r) for r in rows]
    _cache["mat"] = (np.vstack([np.frombuffer(r["embedding"], dtype="float32") for r in rows])
                     if rows else np.zeros((0, config.EMBED_DIM), "float32"))
    _cache["bm25"] = BM25Okapi([_tok(r["page_content"]) for r in rows]) if rows else None
    _cache["n"] = (n, v)


def buscar(consulta: str, top_k: int | None = None, umbral: float | None = None,
           categorias: list[str] | None = None, solo_chile: bool = False) -> dict:
    top_k = top_k or config.TOP_K
    umbral = config.UMBRAL_SIMILITUD if umbral is None else umbral
    _cargar()
    rows = _cache["rows"]
    if not rows:
        return {"evidencia_suficiente": False, "fragmentos": [], "mejor_similitud": 0.0}

    permitido = np.array([
        bool(r["activo"]) and (not categorias or r["categoria_id"] in categorias)
        and (not solo_chile or r["pais"] == "Chile") for r in rows])
    if not permitido.any():
        return {"evidencia_suficiente": False, "fragmentos": [], "mejor_similitud": 0.0}

    q = llm.embed([consulta], "RETRIEVAL_QUERY")[0]
    sim = _cache["mat"] @ q
    sim_f = np.where(permitido, sim, -1)
    bm = np.where(permitido, _cache["bm25"].get_scores(_tok(consulta)), -1)

    n_cand = min(config.CANDIDATOS, int(permitido.sum()))
    top_sem = np.argsort(-sim_f)[:n_cand]
    top_kw = [i for i in np.argsort(-bm)[:n_cand] if bm[i] > 0]

    rrf: dict[int, float] = {}
    for lista in (top_sem, top_kw):
        for rank, i in enumerate(lista):
            rrf[int(i)] = rrf.get(int(i), 0) + 1 / (60 + rank)
    for i in rrf:  # la prioridad de la fuente solo desempata (COR-04)
        rrf[i] += 0.0003 * (5 - rows[i]["prioridad"])

    orden = sorted(rrf, key=lambda i: -rrf[i])[:top_k]
    frags = [{**{k: v for k, v in rows[i].items() if k not in ("embedding", "page_content")},
              "fragmento_id": rows[i]["id"], "similitud": round(float(sim[i]), 4)} for i in orden]
    mejor = float(sim_f.max())
    return {"evidencia_suficiente": mejor >= umbral, "fragmentos": frags, "mejor_similitud": round(mejor, 4)}
