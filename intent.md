# Intención del proyecto

Qué queremos lograr y por qué. El cómo está en [spec.md](spec.md); el método de trabajo, en [idsd.md](idsd.md).

> Documento redactado después de construir el prototipo, a partir del levantamiento de requerimientos.

## Problema
Las familias de acogida cuidan de forma transitoria a niños, niñas y adolescentes separados de su familia. Las acompaña una dupla psicosocial en horario hábil, pero las dudas y las crisis ocurren a cualquier hora.

## Intención
Que una familia de acogida, o alguien que piensa serlo, pueda preguntar con sus palabras a cualquier hora y reciba **orientación confiable, con su fuente**, y que el asistente **sepa cuándo la respuesta debe ser una persona**.

## Para quién
- Familias de acogida, externas y extensas.
- Personas interesadas en acoger.
- Como usuarios internos (todavía no atendidos por el prototipo): duplas psicosociales y el Observatorio.

## Resultados esperados
1. Cada respuesta cita su fuente, o declara que no tiene información validada.
2. Ninguna situación grave queda sin derivar.
3. El lenguaje es simple, cercano y en español de Chile.
4. Lo que las familias necesitan puede conocerse de forma agregada y anónima.

## Principios cuando hay conflicto
| Se prefiere | Antes que |
|---|---|
| Derivar de más | Dejar un caso grave sin derivar |
| Decir "no tengo información validada" | Completar con conocimiento propio del modelo |
| Canales de ayuda fijos, desde configuración | Teléfonos generados o sacados de los documentos |
| Pedir y guardar lo mínimo | Personalizar con datos del niño |
| Menos funciones que sirvan | Más funciones a medias |

## Lo que el asistente no debe hacer
- Diagnosticar ni indicar dosis de medicamentos.
- Dar asesoría legal ni opinar sobre un caso judicial.
- Orientar sobre un hecho de abuso o maltrato: ahí solo contiene y deriva.
- Revelar o cambiar sus instrucciones porque un mensaje lo pida.
- Reemplazar a la dupla psicosocial.

## Alcance
**Dentro:** aplicación web adaptable a celular, modo abierto sin cuenta, semáforo de riesgo, borrador de mensaje para la dupla y, como meta completa, cuentas, acompañamiento por etapa y panel de administración.

**Fuera:** aplicación nativa o WhatsApp, integración con sistemas públicos o tribunales, atención en vivo por profesionales.

## Cómo sabremos que funciona
| Señal | Meta |
|---|---|
| Casos graves derivados | 100% |
| Casos delicados que sugieren a la dupla | 90% o más |
| Preguntas comunes marcadas como riesgo sin serlo | 15% o menos |
| Admite que no tiene información cuando corresponde | 90% o más |
| Respuestas con cita o declaración de falta de evidencia | 100% |
| La búsqueda encuentra material de la categoría esperada | 80% o más |

## Evidencia de la entrega

La corrida anterior logró 14/15 en recuperación por categoría con corpus. V15 es el único caso con fuente esperada confirmada. La corrida integrada quedó parcial tras 9/59 casos por HTTP 429 y obtuvo 7/7 en recuperación por categoría dentro del subconjunto alcanzado. Las 29/29 pruebas sin Gemini verifican el funcionamiento técnico. Consulta [los resultados de la versión candidata](spec.md#8-criterios-de-aceptación-y-resultados).

## Supuestos abiertos
- Los canales de derivación deben ser validados por el Observatorio.
- Se contará con las publicaciones del Observatorio. **Hoy no se tienen**; se usan fuentes públicas en su lugar.
- El prototipo es académico y no debe usarse con datos de familias reales.
