"""Ingesta: lee data/metadata.csv, procesa cada archivo de data/corpus y lo indexa.

Uso:  python ingest.py            (solo documentos nuevos o con cambios que afectan al índice)
      python ingest.py --todo     (reindexa todo)
      python ingest.py --retirar DOC_ID   |   --restaurar DOC_ID
"""
import argparse
import csv
import hashlib
import json
import re
import sys
from contextlib import closing

import config
import db
import llm

CAMPOS_OBLIGATORIOS = ["doc_id", "archivo", "titulo", "pais", "tipo_fuente",
                       "categoria_id", "prioridad", "vigencia", "licencia"]
VERSION_INDICE = 2


def limpiar(texto: str) -> str:
    texto = texto.replace("\r", "")
    texto = re.sub(r"(\w)-[ \t]*\n[ \t]*(\w)", r"\1\2", texto)  # une palabras cortadas por guion
    texto = re.sub(r"[ \t]+", " ", texto)
    texto = re.sub(r"\n\s*\d{1,3}\s*\n", "\n", texto)          # números de página sueltos
    texto = re.sub(r"\n{3,}", "\n\n", texto)
    return texto.strip()


def quitar_repetidas(paginas):
    """Elimina encabezados/pies repetidos (p. ej. 'CVE ... Diario Oficial', 'página 3 de 71'):
    líneas cuyo texto, ignorando dígitos, aparece en >= 40% de las páginas."""
    if len(paginas) < 4:
        return paginas
    norm = lambda l: re.sub(r"\d+", "#", l.strip().lower())
    cuenta = {}
    for _, t in paginas:
        for l in {norm(x) for x in t.split("\n") if x.strip()}:
            cuenta[l] = cuenta.get(l, 0) + 1
    umbral = max(3, 0.4 * len(paginas))
    return [(p, "\n".join(x for x in t.split("\n") if cuenta.get(norm(x), 0) < umbral or not x.strip()))
            for p, t in paginas]


def leer_paginas(ruta) -> list[tuple[int | None, str]]:
    if ruta.suffix.lower() == ".pdf":
        import pymupdf
        paginas = []
        with pymupdf.open(ruta) as pdf:
            for i, p in enumerate(pdf, 1):
                t = p.get_text()
                if len(t.strip()) < 20:
                    print(f"  [aviso] pág. {i} sin texto extraíble")
                    continue
                paginas.append((i, t))
        return quitar_repetidas(paginas)
    return [(None, ruta.read_text(encoding="utf-8"))]


def fragmentar(paginas) -> list[dict]:
    """Agrupa párrafos y oraciones dentro de cada página y sección."""
    limite = config.CHUNK_PALABRAS
    solape = config.CHUNK_SOLAPE
    if not 0 <= solape < limite:
        raise ValueError("Se requiere 0 <= CHUNK_SOLAPE < CHUNK_PALABRAS")

    chunks = []
    for pag, txt in paginas:
        txt = limpiar(txt)
        partes = re.split(r"(?m)^#{1,6} +([^\n]+)$", txt) if pag is None else [txt]
        secciones = [("", partes[0]), *zip(partes[1::2], partes[2::2])]
        for seccion, cuerpo in secciones:
            # Las enumeraciones de los PDF suelen quedar pegadas al párrafo anterior.
            parrafos = re.split(r"\n\s*\n|\n(?=\s*[a-z]\)\s+)", cuerpo.strip())
            unidades = []
            for parrafo in parrafos:
                if not parrafo.strip():
                    continue
                if len(parrafo.split()) <= limite:
                    unidades.append((parrafo.strip(), len(parrafo.split())))
                    continue
                for oracion in re.split(r"(?<=[.!?])\s+", parrafo):
                    palabras = oracion.split()
                    for i in range(0, len(palabras), limite - solape):
                        bloque = palabras[i:i + limite - solape]
                        unidades.append((" ".join(bloque), len(bloque)))

            actual, total = [], 0
            for unidad, n in unidades:
                if actual and total + n > limite:
                    chunks.append({"pagina": pag, "seccion": seccion, "texto": "\n\n".join(actual)})
                    n_cola = min(solape, limite - n)
                    cola = " ".join(" ".join(actual).split()[-n_cola:]) if n_cola else ""
                    actual, total = ([cola] if cola else []), len(cola.split())
                actual.append(unidad)
                total += n
            if actual:
                chunks.append({"pagina": pag, "seccion": seccion, "texto": "\n\n".join(actual)})
    return chunks


def encabezado(doc, f) -> str:
    return (f"[Fuente]: {doc['titulo']} — {doc['autores']} ({doc['anio'] or 's. f.'}), {doc['pais']}\n"
            f"[Categoría]: {doc['categoria_id']} {config.CATEGORIAS.get(doc['categoria_id'], '')}\n"
            f"[Sección]: {f['seccion'] or '—'}\n[Contenido]:\n{f['texto']}")


def hash_indice(ruta, doc) -> str:
    parametros = (VERSION_INDICE, config.CHUNK_PALABRAS, config.CHUNK_SOLAPE,
                  config.EMBED_MODEL, config.EMBED_DIM, doc["titulo"], doc.get("autores"),
                  doc["anio"], doc["pais"], doc["categoria_id"], config.CATEGORIAS[doc["categoria_id"]])
    h = hashlib.sha256(json.dumps(parametros).encode("utf-8"))
    h.update(ruta.read_bytes())
    return h.hexdigest()


def ingestar(forzar=False):
    if not config.METADATA_CSV.exists():
        sys.exit(f"Falta {config.METADATA_CSV}")
    with closing(db.conectar()) as con:
        with open(config.METADATA_CSV, encoding="utf-8-sig", newline="") as fh:
            filas = list(csv.DictReader(fh))
        for doc in filas:
            faltan = [c for c in CAMPOS_OBLIGATORIOS if not (doc.get(c) or "").strip()]
            if faltan:
                print(f"[SALTADO] {doc.get('doc_id')}: faltan metadatos obligatorios {faltan} (COR-06)")
                continue
            if doc["categoria_id"] not in config.CATEGORIAS:
                print(f"[SALTADO] {doc['doc_id']}: categoría inválida {doc['categoria_id']}")
                continue
            ruta = config.CORPUS_DIR / doc["archivo"]
            if not ruta.exists():
                print(f"[SALTADO] {doc['doc_id']}: no existe {ruta.name}")
                continue
            h = hash_indice(ruta, doc)
            previo = con.execute("SELECT hash FROM documentos WHERE doc_id=?", (doc["doc_id"],)).fetchone()
            if previo and previo["hash"] == h and not forzar:
                # solo metadatos pueden haber cambiado: se actualizan sin re-vectorizar (HU-37)
                con.execute("""UPDATE documentos SET prioridad=?, vigencia=?, nota_vigencia=?, tipo_fuente=?,
                               url=?, licencia=?, archivo=? WHERE doc_id=?""",
                            (int(doc["prioridad"]), doc["vigencia"], doc.get("nota_vigencia"), doc["tipo_fuente"],
                             doc.get("url"), doc["licencia"], doc["archivo"], doc["doc_id"]))
                con.commit()
                print(f"[SIN CAMBIOS] {doc['doc_id']}")
                continue

            print(f"[INGESTA] {doc['doc_id']} ← {ruta.name}")
            frags = fragmentar(leer_paginas(ruta))
            if not frags:
                print("  sin texto extraíble, se omite")
                continue
            contenidos = [encabezado(doc, f) for f in frags]
            vectores = llm.embed(contenidos, "RETRIEVAL_DOCUMENT")
            if vectores.shape != (len(frags), config.EMBED_DIM):
                raise ValueError(f"Cantidad o dimensión de embeddings incorrecta para {doc['doc_id']}")

            with con:  # una sola transacción: sin versiones mezcladas
                con.execute("DELETE FROM fragmentos WHERE doc_id=?", (doc["doc_id"],))
                con.execute("""INSERT INTO documentos (doc_id,titulo,autores,anio,pais,tipo_fuente,categoria_id,prioridad,
                               vigencia,nota_vigencia,url,licencia,archivo,hash,activo)
                               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)
                               ON CONFLICT(doc_id) DO UPDATE SET titulo=excluded.titulo, autores=excluded.autores,
                               anio=excluded.anio, pais=excluded.pais, tipo_fuente=excluded.tipo_fuente,
                               categoria_id=excluded.categoria_id, prioridad=excluded.prioridad, vigencia=excluded.vigencia,
                               nota_vigencia=excluded.nota_vigencia, url=excluded.url, licencia=excluded.licencia,
                               archivo=excluded.archivo, hash=excluded.hash, version=version+1""",
                            (doc["doc_id"], doc["titulo"], doc.get("autores"), int(doc["anio"]) if doc["anio"] else None, doc["pais"],
                             doc["tipo_fuente"], doc["categoria_id"], int(doc["prioridad"]), doc["vigencia"],
                             doc.get("nota_vigencia"), doc.get("url"), doc["licencia"], doc["archivo"], h))
                con.executemany(
                    "INSERT INTO fragmentos (doc_id,posicion,seccion,pagina,texto,page_content,embedding) VALUES (?,?,?,?,?,?,?)",
                    [(doc["doc_id"], i, f["seccion"], f["pagina"], f["texto"], c, v.tobytes())
                     for i, (f, c, v) in enumerate(zip(frags, contenidos, vectores))])
            print(f"  {len(frags)} fragmentos indexados")
        n = con.execute("SELECT COUNT(*) FROM fragmentos f JOIN documentos d USING(doc_id) WHERE d.activo=1").fetchone()[0]
        print(f"\nListo. Fragmentos activos en la base: {n}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--todo", action="store_true")
    ap.add_argument("--retirar")
    ap.add_argument("--restaurar")
    a = ap.parse_args()
    if a.retirar or a.restaurar:
        con = db.conectar()
        con.execute("UPDATE documentos SET activo=? WHERE doc_id=?", (0 if a.retirar else 1, a.retirar or a.restaurar))
        con.commit()
        print("OK")
    else:
        ingestar(a.todo)
