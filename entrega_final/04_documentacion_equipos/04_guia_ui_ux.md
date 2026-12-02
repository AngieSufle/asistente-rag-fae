# Guía de pantallas y flujos — IU/UX

> Para el equipo de IU/UX y frontend. Traduce las historias del documento formal (sección 7) a pantallas, componentes y flujos. Las personas de referencia son **Carolina** (cuidadora, de noche, desde el celular), **Rosa** (abuela rural, poca experiencia digital), **Javier** (interesado, sin cuenta), **Daniela** (dupla FAE) y **María** (curadora del Observatorio).

## 1. Principios de diseño

1. **Celular primero.** Diseñar a 360 px y escalar. Carolina escribe a las 3 de la madrugada con una mano.
2. **La ayuda nunca está a más de un toque.** Botón de ayuda inmediata fijo en todas las pantallas, con y sin sesión (HU-10).
3. **Cada respuesta muestra de dónde sale.** Citas visibles y tocables (HU-02).
4. **Primero la acción, después la explicación.** Pasos como tarjetas, no párrafos (HU-32).
5. **Lenguaje simple.** Frases cortas, sin tecnicismos o con glosario desplegable (HU-33).
6. **Calma visual en los momentos difíciles.** Rojo y amarillo se distinguen por color **y** por ícono y texto, nunca solo por color (WCAG 2.1 AA, RNF-06).
7. **Nada de pedir datos que no se usan.** El perfil es opcional y nunca pide datos del niño (PRI-01).

## 2. Qué conservar y qué cambiar del mockup del profesor

| Del mockup (`mvp_agente_rag_fae.html`) | Decisión |
| --- | --- |
| Chat central con accesos rápidos por tema | **Conservar** (HU-06) |
| Panel de ayuda inmediata con teléfono | **Conservar** y hacerlo visible en celular, no solo en el panel lateral de escritorio (HU-10) |
| Pasos numerados y "pipeline visual" de la crisis | **Conservar la idea** como tarjetas de pasos (HU-32) |
| Categorías CAT-01 a CAT-04 | **Cambiar** a la taxonomía de 5 categorías (CAT-01 a CAT-05) |
| Botón "Emergencia / Desregulación" que responde con un protocolo | **Separar**: una desregulación es verde o amarillo (pasos con fuente); una emergencia real va a la tarjeta de canales (rojo), sin protocolo generado |
| Requisitos y protocolos escritos fijos en el código | **Eliminar**: todo contenido viene del corpus con su cita |
| Modal "Geolocalización y oficinas FAE cercanas" | **Dividir**: las oficinas FAE se buscan por región (HU-18); los canales regionales y las urgencias de salud usan la ubicación del celular, pedida solo a demanda y procesada en el propio dispositivo, sin enviarla ni guardarla (HU-10, HU-54, PRI-13). Sin mapa embebido ni PostGIS/Mapbox: lista de 3 resultados con distancia y botón "Cómo llegar" |
| Videos e infografías simuladas | **Reemplazar** por infografías curadas por el Observatorio (HU-35) |
| Etiquetas técnicas visibles ("pgvector", "Base vectorial activa") | **Quitar** de la vista de familias; solo tienen sentido en el panel técnico |

## 3. Inventario de pantallas

### Modo abierto y modo familia

| Pantalla | Historias | Notas |
| --- | --- | --- |
| Bienvenida + aviso de límites (primer uso) | HU-11 | Breve, con botón "Entendido". Accesible luego desde el menú |
| Chat | HU-01 a HU-07, HU-32 a HU-35 | Temas sugeridos al estar vacío; botón de ayuda fijo; micrófono y "Escuchar" |
| Hoja de cita (al tocar una cita) | HU-02 | Extracto + título, autor, año + enlace + aviso de vigencia si aplica |
| Tarjeta de canales (rojo / botón ayuda) | HU-08, HU-10 | Canales nacionales con botón "Llamar" siempre arriba; en modo familia, también la dupla. Debajo, botones "Ver canales de mi zona" y "Ver ayuda cercana" |
| Canales de mi zona y ayuda cercana | HU-10, HU-54 | Antes del permiso, una línea: "Usamos tu ubicación solo en tu celular para mostrarte ayuda de tu zona; no la guardamos ni la enviamos". Sin permiso: selector de región (y comuna para urgencias); en modo familia, la región de la dupla viene sugerida. Urgencias: 3 resultados con distancia, horario y "Cómo llegar" |
| Puente a la dupla | HU-12 a HU-15 | Borrador editable + botones Copiar / WhatsApp / Correo |
| Ruta "Quiero ser familia de acogida" | HU-17, HU-18, HU-19 | Tarjetas de pasos, dudas frecuentes, programas por región, testimonios |
| Activar cuenta (desde el enlace) | HU-21 | Se abre desde el enlace de la dupla: correo + contraseña. Si ya tiene cuenta, inicia sesión y se reasocia |
| Consentimiento | HU-22 | Lenguaje simple, puntos clave arriba, texto completo desplegable |
| Iniciar sesión / recuperar contraseña | HU-23 | |
| Perfil de etapa | HU-27 | 3 preguntas, botón "Omitir" visible |
| Inicio de familia (con sugerencias) | HU-30, HU-31 | 2 a 3 tarjetas según etapa |
| Mi acogimiento (línea de tiempo) | HU-29 | Mes actual marcado; sin alarmas pasado el mes 18 |
| Mi dupla | HU-14 | Contacto, horario, programa FAE y contacto de emergencia |
| Mis conversaciones | HU-24 | Lista de últimos 90 días, borrar |
| Mis datos | HU-25, HU-26 | Descargar y borrar cuenta |

### Backoffice

| Pantalla | Rol | Historias |
| --- | --- | --- |
| Documentos del corpus (lista, carga, edición, retiro) | Curador | HU-36 a HU-38 |
| Canales de derivación | Curador | HU-39 |
| Cola de revisión | Curador | HU-40 |
| Infografías y testimonios | Curador | HU-41 |
| Panel de brechas | Curador, Admin. técnico | HU-51 a HU-53 |
| Mi dupla: contacto y horario | Dupla | HU-43 |
| Mis invitaciones (crear enlace, estado, revocar, desvincular) | Dupla | HU-44, HU-45 |
| Registro de duplas | Curador, Admin. técnico | HU-42 |
| Usuarios y roles | Admin. técnico | HU-46 |
| Parámetros | Admin. técnico | HU-48 |
| Evaluación y panel técnico | Admin. técnico | HU-49, HU-50 |
| Auditoría | Admin. técnico | HU-47 |

## 4. Flujos principales

### 4.1 Consulta con semáforo

```mermaid
flowchart TD
    A[Familia escribe o dicta] --> B{Semáforo}
    B -- rojo --> C[Tarjeta de canales<br/>+ contención breve]
    C --> D[Ofrecer Puente a la dupla]
    B -- verde o amarillo --> E[Mostrar 'Buscando en la bibliografía…']
    E --> F{¿Evidencia suficiente?}
    F -- no --> G[Mensaje: no tengo información validada<br/>+ sugerencias]
    F -- sí --> H[Respuesta en streaming<br/>texto, tarjetas o línea de tiempo + citas]
    H --> I{¿Fue amarillo?}
    I -- sí --> J[Banner: te recomendamos hablar con tu dupla<br/>+ botón Preparar mensaje]
    I -- no --> K[Botones: me sirvió / no me sirvió · Escuchar]
    J --> K
```

### 4.2 Activación de cuenta familia

```mermaid
sequenceDiagram
    actor O as María (Curador)
    actor D as Daniela (Dupla)
    actor C as Carolina (Familia)
    participant S as Sistema
    O->>S: Registra la dupla de Daniela (HU-42)
    S-->>D: Correo para activar su usuario
    D->>S: Genera un enlace para Carolina (HU-44)
    S-->>D: Enlace de un solo uso, vence en 30 días
    D->>C: Le envía el enlace por WhatsApp o correo
    C->>S: Abre el enlace + correo + contraseña (HU-21)
    S-->>C: Consentimiento en lenguaje simple (HU-22)
    C->>S: Acepta
    S-->>C: Correo de verificación
    C->>S: Verifica
    S-->>C: Perfil de etapa opcional (HU-27) → Inicio de familia
    Note over D,S: Daniela ve "enlace usado", nunca el correo ni las conversaciones de Carolina
```

### 4.3 Puente a la dupla

```mermaid
flowchart LR
    A[Conversación amarillo o rojo] --> B[Botón 'Preparar mensaje para mi dupla']
    B --> C[Borrador de 120 palabras o menos<br/>sin datos del niño]
    C --> D[Familia lo edita]
    D --> E{¿Tiene cuenta asociada a su dupla?}
    E -- sí --> F[Copiar · WhatsApp · Correo<br/>con contacto de la dupla]
    E -- no --> G[Copiar + canales generales]
    F --> H[Se envía desde el teléfono de la familia<br/>el sistema no guarda el borrador]
    G --> H
```

## 5. Componentes clave

| Componente | Especificación |
| --- | --- |
| **Botón de ayuda inmediata** | Fijo, visible en toda pantalla; ícono + texto "Ayuda ahora"; abre la tarjeta de canales en un toque |
| **Tarjeta de canales** | Lista configurada por el curador (nunca generada por el modelo). Cada canal: nombre, para qué sirve, horario, botón "Llamar" (`tel:`) o enlace. Emergencias vitales primero; nunca un mapa antes de los teléfonos |
| **Mensaje del asistente** | Texto en streaming; bloques de pasos o línea de tiempo cuando corresponda; citas al final de cada idea; acciones: Escuchar, Me sirvió, No me sirvió |
| **Cita** | Etiqueta corta "(Autor, año)" tocable → hoja con extracto, título y enlace; distintivo "Vigencia diferida" o "Derogada" si aplica |
| **Tarjeta de pasos** | Máximo 6 tarjetas; número grande, título de pocas palabras y una línea; cita al pie |
| **Banner amarillo** | Ícono + "Esto conviene conversarlo con tu dupla" + botón "Preparar mensaje" |
| **Línea de tiempo** | Meses desde el inicio, mes actual destacado, hitos de referencia (llegada, convivencia, preparación del egreso, egreso, post-egreso); sin colores de alerta |
| **Glosario desplegable** | Término subrayado punteado → definición breve |
| **Entrada de mensaje** | Campo amplio, micrófono para dictar, botón enviar; texto de ayuda con un ejemplo de pregunta |

## 6. Estados que hay que diseñar

| Estado | Qué ve la persona |
| --- | --- |
| Cargando | "Buscando en la bibliografía…" (sin nombres técnicos) |
| Sin evidencia | "No tengo información validada sobre esto. Puedes reformular la pregunta o consultarlo con tu dupla." |
| Proveedor de modelos caído | "El asistente no está disponible en este momento." **El botón de ayuda y la tarjeta de canales siguen funcionando** (RNF-02) |
| Sin conexión | Aviso de conexión + tarjeta de canales disponible si ya estaba cargada |
| Límite de consultas (modo abierto) | Aviso amable + verificación anti-bots (RNF-14) |
| Enlace inválido | "Este enlace no es válido o ya venció. Pide uno nuevo a tu dupla." |

## 7. Textos de ejemplo (borradores para validar con la contraparte)

- **Aviso de límites:** "Soy un asistente que te orienta con información de la bibliografía del Observatorio de Familias de Acogida. No reemplazo a tu dupla ni doy asesoría legal o médica. Si alguien está en peligro, usa el botón Ayuda ahora."
- **Contención breve (rojo):** "Lo que cuentas es importante y necesita la ayuda de una persona ahora. Estos son los canales que pueden ayudarte."
- **Banner amarillo:** "Esto conviene conversarlo con tu dupla. ¿Quieres que te prepare un mensaje para enviárselo?"
- **Sin evidencia:** "No encontré información validada sobre esto en la bibliografía. ¿Quieres intentar con otras palabras o prefieres consultarlo con tu dupla?"

El tono final de estos textos debe validarlo el Observatorio.

## 8. Accesibilidad (checklist rápido)

- [ ] Contraste AA en todos los textos, incluido el texto sobre fondos rojo y amarillo
- [ ] Tamaño de texto ajustable sin romper el diseño
- [ ] Todo operable con teclado y con lector de pantalla
- [ ] Imágenes e infografías con texto alternativo
- [ ] Botones de al menos 44 × 44 px
- [ ] Sin desplazamiento horizontal a 360 px
