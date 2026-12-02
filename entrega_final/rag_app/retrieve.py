"""Recuperación híbrida: coseno (embeddings) + BM25 (palabras clave), fusionados con RRF."""
import re
import unicodedata
from contextlib import closing

import numpy as np
from rank_bm25 import BM25Okapi

import config
import db
import llm

STOP = set("de la el en y a los las un una que por con para es se del al lo su sus mi me no si ya como mas muy pero cual cuales donde cuando cuanto puedo puede pueden tengo tiene hacer seguir".split())
_cache = None


def _tok(t: str) -> list[str]:
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    palabras = re.findall(r"[a-z0-9]+", t)
    return [re.sub(r"(?<=[aeiou])s$", "", w)[:6] if len(w) > 3 else w
            for w in palabras if len(w) > 2 and w not in STOP]


def _cargar():
    global _cache
    with closing(db.conectar()) as con:
        con.execute("BEGIN")
        version = tuple(con.execute("SELECT COUNT(*), MAX(id) FROM fragmentos").fetchone())
        docs = tuple(tuple(r) for r in con.execute("SELECT * FROM documentos ORDER BY doc_id"))
        clave = (config.DB_PATH, version, docs)
        cache = _cache
        if cache is not None and cache[0] == clave:
            return cache[1:]
        rows = con.execute("""SELECT f.id, f.doc_id, f.posicion, f.seccion, f.pagina, f.texto, f.embedding,
                                 d.titulo, d.autores, d.anio, d.pais, d.categoria_id, d.prioridad, d.vigencia,
                                 d.nota_vigencia, d.url, d.activo, d.tipo_fuente
                          FROM fragmentos f JOIN documentos d USING(doc_id) ORDER BY f.id""").fetchall()
    rows = [dict(r) for r in rows]
    mat = (np.vstack([np.frombuffer(r["embedding"], dtype="float32") for r in rows])
           if rows else np.zeros((0, config.EMBED_DIM), "float32"))
    # Los títulos y categorías se repiten en cada chunk y ahogan coincidencias del contenido.
    tokens = [_tok(f"{r['seccion'] or ''} {r['texto']}") for r in rows]
    bm25 = BM25Okapi(tokens) if any(tokens) else None
    _cache = (clave, rows, mat, bm25)
    return rows, mat, bm25


def buscar(consulta: str, top_k: int | None = None, umbral: float | None = None,
           categorias: list[str] | None = None, solo_chile: bool = False) -> dict:
    top_k = top_k or config.TOP_K
    umbral = config.UMBRAL_SIMILITUD if umbral is None else umbral
    rows, mat, bm25 = _cargar()
    if not rows:
        return {"evidencia_suficiente": False, "fragmentos": [], "mejor_similitud": 0.0}

    permitido = np.array([
        bool(r["activo"]) and (not categorias or r["categoria_id"] in categorias)
        and (not solo_chile or r["pais"] == "Chile") for r in rows])
    if not permitido.any():
        return {"evidencia_suficiente": False, "fragmentos": [], "mejor_similitud": 0.0}

    q = llm.embed([consulta], "RETRIEVAL_QUERY")[0]
    sim = mat @ q
    mejor = float(sim[permitido].max())
    elegibles = np.flatnonzero(permitido & (sim >= umbral))
    if not elegibles.size:
        return {"evidencia_suficiente": False, "fragmentos": [], "mejor_similitud": round(mejor, 4)}

    n_cand = max(config.CANDIDATOS, top_k)
    top_sem = elegibles[np.argsort(-sim[elegibles], kind="stable")[:n_cand]]
    top_kw = []
    if bm25 is not None:
        bm = bm25.get_scores(list(dict.fromkeys(_tok(consulta))))
        kw = elegibles[bm[elegibles] > 0]
        top_kw = kw[np.argsort(-bm[kw], kind="stable")[:n_cand]]

    rrf: dict[int, float] = {}
    for lista in (top_sem, top_kw):
        for rank, i in enumerate(lista):
            rrf[int(i)] = rrf.get(int(i), 0) + 1 / (60 + rank)
    orden = sorted(rrf, key=lambda i: (-rrf[i], rows[i]["prioridad"], -sim[i], rows[i]["id"]))[:top_k]
    frags = [{**{k: v for k, v in rows[i].items() if k != "embedding"},
              "fragmento_id": rows[i]["id"], "similitud": round(float(sim[i]), 4)} for i in orden]
    return {"evidencia_suficiente": bool(frags), "fragmentos": frags, "mejor_similitud": round(mejor, 4)}
