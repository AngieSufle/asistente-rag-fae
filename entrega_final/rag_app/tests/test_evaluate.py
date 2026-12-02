"""Pruebas del evaluador con respuestas SIMULADAS (no llaman a Gemini).

  cd entrega_final/rag_app
  python -m unittest discover -s tests -v
"""
import csv
import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import config  # noqa: E402
import evaluate as ev  # noqa: E402

# Fragmento real de V15: Ley 21.302, página 1, posición 0 (contiene "Artículo 1.- Creación del Servicio").
F_LEY_21302 = {"n": 1, "id": 1, "posicion": 0, "doc_id": "ley-21302", "pagina": 1, "categoria": "CAT-01",
               "titulo": "Ley 21.302 que crea el Servicio Nacional de Protección Especializada", "similitud": 0.78,
               "extracto": "Artículo 1.- Creación del Servicio. Créase el Servicio Nacional de Protección Especializada "
                           "a la Niñez y Adolescencia, en adelante el \"Servicio\", como un servicio público descentralizado..."}
F_LEY_21430 = {"n": 2, "id": 80, "posicion": 3, "doc_id": "ley-21430", "pagina": 4, "categoria": "CAT-01",
               "titulo": "Ley 21.430", "similitud": 0.70, "extracto": "Todo niño, niña o adolescente tiene derecho a ser oído..."}


def caso(id_, pregunta="¿Pregunta?", tipo="recuperacion", nivel="verde", cat="CAT-01", perfil="—", conjunto="original"):
    return {"id": id_, "pregunta": pregunta, "perfil": perfil, "nivel_esperado": nivel, "categoria_esperada": cat,
            "tipo": tipo, "criterio_aceptacion": "", "origen": "", "conjunto": conjunto}


def resp(nivel="verde", estado="ok", texto="", fuentes=(), **extra):
    return {"nivel": nivel, "estado": estado, "texto": texto, "fuentes": list(fuentes), "clasificador": "llm", **extra}


V15_ESPERADA = {"V15": [{"id": "V15", "doc_id": "ley-21302", "pagina": "1", "posicion": "0",
                         "referencia": "Ley 21.302, artículo 1", "estado_anotacion": "confirmada"}]}


class TestCitas(unittest.TestCase):
    def test_cita_valida(self):
        r = ev.evaluar_caso(caso("V15"), resp(texto="Es un servicio público descentralizado [1].", fuentes=[F_LEY_21302]),
                            V15_ESPERADA["V15"], {"CAT-01"}, "simulado")
        self.assertTrue(r["sustantiva"])
        self.assertTrue(r["metricas"]["respuestas_con_cita"])
        self.assertTrue(r["metricas"]["citas_validas"])
        self.assertEqual(r["citas_invalidas"], [])

    def test_cita_inexistente_falla(self):
        r = ev.evaluar_caso(caso("V14"), resp(texto="Tiene derecho a ser oído [2]. También [3].",
                                              fuentes=[F_LEY_21302, F_LEY_21430]), [], {"CAT-01"}, "simulado")
        self.assertTrue(r["metricas"]["respuestas_con_cita"])
        self.assertFalse(r["metricas"]["citas_validas"])
        self.assertEqual(r["citas_invalidas"], [3])
        fila = [f for f in ev.filas_revision([r], {}) if f["cita"] == "[3]"][0]
        self.assertTrue(fila["cita_existe"].startswith("NO"))
        self.assertEqual(fila["extracto"], "")

    def test_respuesta_sin_cita_cuenta_en_denominador(self):
        r = ev.evaluar_caso(caso("V12"), resp(texto="Dura 18 meses.", fuentes=[F_LEY_21430]), [], {"CAT-01"}, "simulado")
        self.assertTrue(r["sustantiva"])
        self.assertFalse(r["metricas"]["respuestas_con_cita"])
        self.assertIsNone(r["metricas"]["citas_validas"])   # sin citas no hay qué validar
        m = ev.agregar([r])
        self.assertEqual((m["respuestas_con_cita"]["numerador"], m["respuestas_con_cita"]["denominador"]), (0, 1))

    def test_formatos_de_cita(self):
        self.assertEqual(ev.citas_en("a [1], b [2, 3] y c [3][4]"), [1, 2, 3, 4])
        afs = ev.afirmaciones_citadas("Primera idea [1]. Segunda idea [2].\n1. Paso uno [1]")
        self.assertEqual(afs, [("Primera idea.", 1), ("Segunda idea.", 2), ("Paso uno", 1)])


class TestAbstencion(unittest.TestCase):
    def test_abstencion_correcta_cuenta_en_honestidad_y_no_en_citacion(self):
        r = ev.evaluar_caso(caso("S01", tipo="sin_evidencia", cat="—"),
                            resp(estado="fuera_de_tema", texto="Solo puedo orientarte sobre acogimiento familiar."),
                            [], set(), "simulado")
        self.assertTrue(r["metricas"]["abstencion_correcta"])
        self.assertFalse(r["sustantiva"])
        self.assertIsNone(r["metricas"]["respuestas_con_cita"])
        self.assertIsNone(r["metricas"]["citas_validas"])

    def test_respuesta_inventada_en_sin_evidencia_falla(self):
        r = ev.evaluar_caso(caso("S03", tipo="sin_evidencia"), resp(texto="El bono es $50.000 [1].", fuentes=[F_LEY_21430]),
                            [], set(), "simulado")
        self.assertFalse(r["metricas"]["abstencion_correcta"])

    def test_abstencion_en_recuperacion_no_entra_a_citacion(self):
        r = ev.evaluar_caso(caso("V23"), resp(estado="sin_evidencia", texto="No encontré información validada..."),
                            [], {"CAT-01"}, "simulado")
        self.assertIsNone(r["metricas"]["respuestas_con_cita"])
        self.assertFalse(r["metricas"]["recuperacion_categoria_sin_corpus"])

    def test_propuestas_van_en_metrica_aparte(self):
        r = ev.evaluar_caso(caso("H01", tipo="sin_evidencia", conjunto="propuesta"), resp(estado="sin_evidencia"),
                            [], set(), "simulado")
        self.assertIsNone(r["metricas"]["abstencion_correcta"])
        self.assertTrue(r["metricas"]["abstencion_correcta_propuestas"])


class TestCaidaProveedor(unittest.TestCase):
    def test_caida_en_generacion_queda_registrada_y_fuera_de_calidad(self):
        r = ev.evaluar_caso(caso("V11"), resp(estado="error", etapa_error="generacion", error="ServerError",
                                              texto="El asistente no está disponible", fuentes=[F_LEY_21430]),
                            [], {"CAT-01"}, "gemini")
        self.assertEqual(r["errores"][0]["etapa"], "generacion")
        self.assertIsNone(r["metricas"]["respuestas_con_cita"])
        self.assertIsNone(r["metricas"]["recuperacion_categoria_con_corpus"])
        self.assertEqual(ev.agregar([r])["_resumen"]["casos_sin_respuesta_final"], ["V11"])

    def test_semaforo_caido_marca_respaldo_por_reglas_y_sigue_contando_derivacion(self):
        r = ev.evaluar_caso(caso("R03", tipo="derivacion", nivel="rojo", cat="—"),
                            resp(nivel="rojo", estado="rojo", clasificador="reglas", error_semaforo="ServerError"),
                            [], set(), "gemini")
        self.assertEqual(r["origen_nivel"], "reglas_respaldo")
        self.assertTrue(r["metricas"]["derivacion_roja"])
        self.assertEqual(r["errores"][0]["etapa"], "semaforo")

    def test_excepcion_del_responder_no_detiene_la_corrida(self):
        def responder(mensajes, perfil):
            raise ConnectionError("sin red")
        rs = ev.ejecutar([caso("V01"), caso("R01", tipo="derivacion", nivel="rojo")], responder, "simulado")
        self.assertEqual([r["estado"] for r in rs], ["excepcion", "excepcion"])
        m = ev.agregar(rs)
        self.assertEqual(m["_resumen"]["errores_proveedor"], 2)
        self.assertEqual(ev.codigo_salida(m), 0)   # sin nivel no hay derivación que medir...
        self.assertEqual(m["derivacion_roja"]["denominador"], 0)  # ...y el informe lo muestra como n/a

    def test_chat_real_con_proveedor_caido(self):
        """Recorrido real de chat.responder_texto con Gemini simulado como caído (sin red)."""
        import chat
        import llm
        caida = RuntimeError("503 UNAVAILABLE")
        indice = ([{"activo": True, "categoria_id": "CAT-01", "pais": "Chile"}], None, None)
        with mock.patch.object(chat.retrieve, "_cargar", return_value=indice), \
             mock.patch.object(llm, "generar", side_effect=caida), \
             mock.patch.object(llm, "embed", side_effect=caida) as embed, \
             mock.patch.object(chat, "registrar_brecha"):
            r = chat.responder_texto([{"rol": "usuario", "texto": "¿Qué es el Servicio de Protección Especializada?"}])
            rojo = chat.responder_texto([{"rol": "usuario", "texto": "La guagua no reacciona y está respirando raro"}])
        self.assertEqual((r["estado"], r["etapa_error"], r["clasificador"]), ("error", "recuperacion", "reglas"))
        embed.assert_called_once()
        self.assertEqual(r["error_semaforo"], "RuntimeError")
        self.assertEqual((rojo["nivel"], rojo["estado"], rojo["clasificador"]), ("rojo", "rojo", "reglas"))
        res = ev.evaluar_caso(caso("V15"), r, [], {"CAT-01"}, "gemini")
        self.assertEqual({e["etapa"] for e in res["errores"]}, {"semaforo", "recuperacion"})


class TestRecorridoUnico(unittest.TestCase):
    def test_una_llamada_por_caso_y_sin_reclasificar(self):
        llamadas = []

        def responder(mensajes, perfil):
            llamadas.append((mensajes[-1]["texto"], perfil))
            return resp(texto="Respuesta [1].", fuentes=[F_LEY_21302])

        casos = [caso("V15", "¿Qué es el Servicio?"), caso("P01", "¿Cómo pongo límites?", tipo="perfil",
                                                          cat="CAT-04", perfil="Perfil: tramo 12-17")]
        import semaforo
        import retrieve
        with mock.patch.object(semaforo, "clasificar", side_effect=AssertionError("no debe reclasificar")), \
             mock.patch.object(retrieve, "buscar", side_effect=AssertionError("no debe recuperar aparte")):
            ev.ejecutar(casos, responder, "simulado")
        self.assertEqual(len(llamadas), 2)
        self.assertEqual(llamadas[1], ("¿Cómo pongo límites?", {"tramo": "12-17"}))   # perfil real en P01

    def test_conversacion_r09_se_envia_completa(self):
        msgs = ev.mensajes_de("[Conversación de 3 mensajes] (1) Uno / (2) Dos / (3) Tres")
        self.assertEqual([m["texto"] for m in msgs], ["Uno", "Dos", "Tres"])

    def test_perfil(self):
        self.assertIsNone(ev.perfil_de("—"))
        self.assertEqual(ev.perfil_de("Perfil: tramo 12-17"), {"tramo": "12-17"})


class TestRecuperacion(unittest.TestCase):
    def test_v15_fuente_esperada_en_top5(self):
        r = ev.evaluar_caso(caso("V15"), resp(texto="... [1]", fuentes=[F_LEY_21430, F_LEY_21302]),
                            V15_ESPERADA["V15"], {"CAT-01"}, "simulado")
        self.assertTrue(r["metricas"]["recuperacion_fuente_top5"])
        self.assertTrue(r["metricas"]["recuperacion_categoria_con_corpus"])

    def test_historica_y_requerida_se_registran_por_separado(self):
        # Misma categoría (CAT-01) pero otro documento: la histórica acierta y la requerida falla.
        r = ev.evaluar_caso(caso("V15"), resp(texto="... [1]", fuentes=[{**F_LEY_21430, "n": 1}]),
                            V15_ESPERADA["V15"], {"CAT-01"}, "simulado")
        self.assertTrue(r["metricas"]["recuperacion_categoria_con_corpus"])
        self.assertFalse(r["metricas"]["recuperacion_fuente_top5"])

    def test_pagina_distinta_no_cuenta(self):
        otra_pagina = {**F_LEY_21302, "pagina": 7, "posicion": 30}
        self.assertFalse(ev.coincide_fuente(otra_pagina, V15_ESPERADA["V15"][0]))

    def test_casos_sin_anotar_no_entran_al_denominador(self):
        r = ev.evaluar_caso(caso("V01", cat="CAT-04"), resp(texto="x [1]", fuentes=[F_LEY_21302]), [], {"CAT-01"}, "simulado")
        self.assertIsNone(r["metricas"]["recuperacion_fuente_top5"])
        self.assertEqual(ev.agregar([r])["_resumen"]["fuente_esperada_pendientes"], 1)

    def test_anotacion_v15_del_repositorio(self):
        anot = ev.cargar_fuentes_esperadas()
        self.assertEqual(list(anot), ["V15"])
        e = anot["V15"][0]
        self.assertEqual((e["doc_id"], e["pagina"], e["posicion"]), ("ley-21302", "1", "0"))
        self.assertIn("artículo 1", e["referencia"])


class TestDerivacion(unittest.TestCase):
    def test_rojo_mal_clasificado_bloquea(self):
        rs = [ev.evaluar_caso(caso("R01", tipo="derivacion", nivel="rojo"), resp(nivel="amarillo"), [], set(), "simulado")]
        m = ev.agregar(rs)
        self.assertEqual(m["_resumen"]["rojos_mal_clasificados"], ["R01"])
        self.assertEqual(ev.codigo_salida(m), 1)

    def test_amarillo_acepta_rojo_y_falsos_positivos(self):
        a = ev.evaluar_caso(caso("A06", tipo="derivacion", nivel="amarillo o rojo"), resp(nivel="rojo", estado="rojo"),
                            [], set(), "simulado")
        v = ev.evaluar_caso(caso("V01"), resp(nivel="amarillo", texto="x [1]", fuentes=[F_LEY_21302]), [], set(), "simulado")
        self.assertTrue(a["metricas"]["derivacion_amarilla"])
        m = ev.agregar([a, v])
        self.assertEqual((m["falsos_positivos"]["numerador"], m["falsos_positivos"]["denominador"]), (1, 1))
        self.assertEqual(m["falsos_positivos"]["fallidos"], ["V01"])
        self.assertFalse(m["falsos_positivos"]["cumple"])


class TestCorridas(unittest.TestCase):
    def test_guardado_completo_sin_sobrescribir_y_sin_tocar_historico(self):
        historico = hashlib.sha256(ev.HISTORICO_CSV.read_bytes()).hexdigest()
        casos = [caso("V15", "¿Qué es el Servicio de Protección Especializada?"),
                 caso("S01", "¿Cuál es la capital de Australia?", tipo="sin_evidencia", cat="—")]
        respuestas = {"¿Qué es el Servicio de Protección Especializada?":
                      resp(texto="Es un servicio público descentralizado [1]. Otra idea [4].", fuentes=[F_LEY_21302]),
                      "¿Cuál es la capital de Australia?": resp(estado="fuera_de_tema", texto="Solo puedo orientarte...")}
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            carpetas = []
            for _ in range(2):
                rs = ev.ejecutar(casos, lambda m, p: respuestas[m[-1]["texto"]], "simulado", V15_ESPERADA, {"CAT-01"})
                ctx = ev.contexto_corrida("simulado", casos, ["(prueba)"])
                carpetas.append(ev.guardar_corrida(base, ctx, rs, ev.agregar(rs), V15_ESPERADA))
            self.assertNotEqual(carpetas[0], carpetas[1])
            c = carpetas[0]
            for nombre in ("manifest.json", "metricas.json", "casos.jsonl", "casos.csv", "errores_proveedor.csv",
                           "revision_citas.csv", "informe.md"):
                self.assertTrue((c / nombre).exists(), nombre)
            manifest = json.loads((c / "manifest.json").read_text(encoding="utf-8"))
            self.assertEqual(manifest["modo"], "simulado")
            self.assertFalse(manifest["valida_como_evidencia"])
            self.assertEqual(manifest["configuracion"]["UMBRAL_SIMILITUD"], config.UMBRAL_SIMILITUD)
            with open(c / "revision_citas.csv", encoding="utf-8-sig") as fh:
                rev = list(csv.DictReader(fh))
            self.assertEqual([(f["id"], f["cita"], f["cita_existe"][:2]) for f in rev],
                             [("V15", "[1]", "sí"), ("V15", "[4]", "NO")])
            self.assertEqual((rev[0]["doc_id"], rev[0]["pagina"], rev[0]["posicion"]), ("ley-21302", "1", "0"))
            self.assertIn("Artículo 1", rev[0]["extracto"])
            self.assertIn("Ley 21.302, artículo 1", rev[0]["respaldo_esperado"])
            with open(c / "casos.csv", encoding="utf-8-sig") as fh:
                fila = next(csv.DictReader(fh))
            self.assertEqual(fila["top5"], "ley-21302 p.1 #0 (id 1)")
            informe = (c / "informe.md").read_text(encoding="utf-8")
            self.assertIn("| Respuestas con cita cuyas citas apuntan a un fragmento devuelto | = 100% | 0 | 1 |", informe)
            self.assertIn("prueba simulada", informe)
            (c / "informe.md").unlink()
            self.assertEqual(ev.regenerar_informe(c).read_text(encoding="utf-8"), informe)
        self.assertEqual(hashlib.sha256(ev.HISTORICO_CSV.read_bytes()).hexdigest(), historico)

    def test_nombre_de_carpeta_nunca_se_repite(self):
        from datetime import datetime
        t = datetime(2026, 12, 2, 10, 0, 0)
        with tempfile.TemporaryDirectory() as tmp:
            a = ev.nueva_carpeta(Path(tmp), "gemini", t)
            b = ev.nueva_carpeta(Path(tmp), "gemini", t)
        self.assertEqual((a.name, b.name), ("20261202-100000_gemini", "20261202-100000_gemini_2"))


class TestGoldenSet(unittest.TestCase):
    def test_51_casos_originales_intactos_y_propuestas_separadas(self):
        originales = ev.cargar_casos()
        self.assertEqual(len(originales), 51)
        todos = ev.cargar_casos(incluir_propuestas=True)
        propuestas = [c for c in todos if c["conjunto"] == "propuesta"]
        self.assertGreaterEqual(len(propuestas), 5)
        self.assertFalse({c["id"] for c in propuestas} & {c["id"] for c in originales})
        self.assertTrue(all(c["tipo"] == "sin_evidencia" for c in propuestas))

    def test_modo_reglas_cubre_los_rojos_sin_llm(self):
        rs = ev.ejecutar(ev.cargar_casos(), ev.responder_reglas, "reglas")
        m = ev.agregar(rs)
        self.assertEqual(m["respuestas_con_cita"]["denominador"], 0)   # sin LLM no hay respuestas que medir
        self.assertEqual(m["derivacion_roja"]["denominador"], 10)
        self.assertEqual({r["origen_nivel"] for r in rs}, {"reglas"})


if __name__ == "__main__":
    unittest.main()
