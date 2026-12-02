// Datos simulados del prototipo. Todo contenido que no proviene de la documentación
// del proyecto está marcado como DEMO o "[… por validar]".

export type CatId = 'CAT-01' | 'CAT-02' | 'CAT-03' | 'CAT-04' | 'CAT-05'

export const CATEGORIES: Record<CatId, { name: string; friendly: string; desc: string }> = {
  'CAT-01': { name: 'Marco normativo y técnico', friendly: 'Leyes y derechos', desc: 'Leyes, directrices y orientaciones técnicas' },
  'CAT-02': { name: 'Autocuidado y bienestar del cuidador', friendly: 'Cuidarme a mí', desc: 'Estrés, desgaste, duelo y redes de apoyo' },
  'CAT-03': { name: 'Transiciones y adopción', friendly: 'Egreso y despedidas', desc: 'Egreso, plan de enlace y continuidad de vínculos' },
  'CAT-04': { name: 'Preparación previa y formación', friendly: 'Crianza y preparación', desc: 'Requisitos, postulación y crianza práctica' },
  'CAT-05': { name: 'Experiencia y perspectiva del NNA', friendly: 'Lo que vive el niño', desc: 'Vivencias, estabilidad y regulación emocional' },
}

export type Vigencia = 'vigente' | 'diferida' | 'derogada'

export type Source = {
  id: string
  short: string
  title: string
  authors: string
  year: number
  cat: CatId
  type: string
  vigencia: Vigencia
  vigenciaNote?: string
  url?: string
  page?: number
  excerpt: string
  demoExcerpt: boolean
}

const DEMO_EXCERPT =
  'Extracto demostrativo. En la versión implementada aquí aparece el fragmento exacto recuperado de la bibliografía que sustenta esta idea.'

export const SOURCES: Record<string, Source> = {
  'obs-2024': {
    id: 'obs-2024-pais-que-se-forma',
    short: 'Cereceda et al., 2024',
    title: 'Familias de acogida: un país que se forma para cuidar y proteger',
    authors: 'Cereceda, M., Moyano, M. V., Blanco, V., Salazar, M. y Zambrano, V.',
    year: 2024,
    cat: 'CAT-04',
    type: 'Publicación del Observatorio',
    vigencia: 'vigente',
    excerpt: DEMO_EXCERPT,
    demoExcerpt: true,
  },
  'obs-2026': {
    id: 'obs-2026-acogida-a-adopcion',
    short: 'Blanco-Castro et al., 2026',
    title: 'De familias de acogida a familias de adopción: experiencias en Chile',
    authors: 'Blanco-Castro, V., Moyano Yugovic, M., Cereceda Martínez, M., Salazar-Muñoz, M., Osorio Carvajal, G. y Zambrano Lizama, V.',
    year: 2026,
    cat: 'CAT-03',
    type: 'Publicación del Observatorio',
    vigencia: 'vigente',
    url: 'https://doi.org/10.36576/2660-9525.64.149',
    excerpt: DEMO_EXCERPT,
    demoExcerpt: true,
  },
  'ley-21430': {
    id: 'ley-21430',
    short: 'Ley 21.430',
    title: 'Ley 21.430 sobre garantías y protección integral de los derechos de la niñez y adolescencia',
    authors: 'República de Chile',
    year: 2022,
    cat: 'CAT-01',
    type: 'Normativa',
    vigencia: 'vigente',
    excerpt: DEMO_EXCERPT,
    demoExcerpt: true,
  },
  'ley-21302': {
    id: 'ley-21302',
    short: 'Ley 21.302',
    title: 'Ley 21.302 que crea el Servicio Nacional de Protección Especializada a la Niñez y Adolescencia',
    authors: 'República de Chile',
    year: 2021,
    cat: 'CAT-01',
    type: 'Normativa',
    vigencia: 'vigente',
    excerpt: DEMO_EXCERPT,
    demoExcerpt: true,
  },
  'ley-21760': {
    id: 'ley-21760',
    short: 'Ley 21.760',
    title: 'Ley 21.760 (adopción)',
    authors: 'República de Chile',
    year: 2025,
    cat: 'CAT-01',
    type: 'Normativa',
    vigencia: 'diferida',
    vigenciaNote: 'Vigencia diferida hasta la publicación de su reglamento (dato a confirmar por el Observatorio).',
    excerpt: DEMO_EXCERPT,
    demoExcerpt: true,
  },
  'demo-crianza': {
    id: 'demo-guia-crianza',
    short: 'Guía demostrativa, s/f',
    title: '[Documento demostrativo] Guía práctica de crianza respetuosa',
    authors: 'Fuente por definir por el equipo NLP',
    year: 0,
    cat: 'CAT-04',
    type: 'Guía práctica (demo)',
    vigencia: 'vigente',
    excerpt: DEMO_EXCERPT,
    demoExcerpt: true,
  },
}

// Canales: 131 y 133 están confirmados en HU-54. El resto es marcador explícito.
export type Channel = {
  id: string
  name: string
  purpose: string
  hours: string
  phone?: string
  link?: string
  level: 'vital' | 'denuncia' | 'salud-mental' | 'regional'
  validated: boolean
  region?: string
}

export const NATIONAL_CHANNELS: Channel[] = [
  { id: 'samu', name: 'SAMU', purpose: 'Emergencia de salud o riesgo vital', hours: '24 horas', phone: '131', level: 'vital', validated: true },
  { id: 'carabineros', name: 'Carabineros', purpose: 'Peligro, violencia en curso o persona desaparecida', hours: '24 horas', phone: '133', level: 'vital', validated: true },
  { id: 'denuncia', name: '[Canal por validar]', purpose: 'Denuncia de maltrato o abuso a niños, niñas y adolescentes', hours: '[Horario por validar]', phone: '[N.º por validar]', level: 'denuncia', validated: false },
  { id: 'prevencion', name: '[Canal por validar]', purpose: 'Apoyo en salud mental y prevención del suicidio', hours: '[Horario por validar]', phone: '[N.º por validar]', level: 'salud-mental', validated: false },
]

export const REGIONS = [
  'Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso', 'Metropolitana de Santiago',
  "Libertador General Bernardo O'Higgins", 'Maule', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Ríos', 'Los Lagos',
  'Aysén del General Carlos Ibáñez del Campo', 'Magallanes y de la Antártica Chilena',
]

export const COMUNAS_DEMO: Record<string, string[]> = {
  'Los Lagos': ['Puerto Montt', 'Osorno', 'Castro', 'Puerto Varas'],
  'Ñuble': ['Chillán', 'San Carlos', 'Bulnes', 'Quirihue'],
  'Antofagasta': ['Antofagasta', 'Calama', 'Tocopilla'],
  'Metropolitana de Santiago': ['Santiago', 'Maipú', 'Puente Alto', 'La Florida'],
}

export const URGENCIAS_DEMO = [
  { name: '[Demo] SAPU Establecimiento A', type: 'SAPU', address: 'Dirección demostrativa 123', hours: 'Lun–Dom · 17:00 a 08:00', km: 1.2 },
  { name: '[Demo] SAR Establecimiento B', type: 'SAR', address: 'Dirección demostrativa 456', hours: '24 horas', km: 2.8 },
  { name: '[Demo] Hospital C — Urgencia', type: 'Hospital', address: 'Dirección demostrativa 789', hours: '24 horas', km: 4.5 },
]

export const FAE_PROGRAMS_DEMO: Record<string, { name: string; contact: string; email: string }[]> = {
  'Antofagasta': [{ name: '[Demo] Programa FAE Antofagasta Norte', contact: '[Teléfono por validar]', email: '[correo por validar]' }],
  'Los Lagos': [
    { name: '[Demo] Programa FAE Puerto Montt', contact: '[Teléfono por validar]', email: '[correo por validar]' },
    { name: '[Demo] Programa FAE Chiloé', contact: '[Teléfono por validar]', email: '[correo por validar]' },
  ],
  'Metropolitana de Santiago': [{ name: '[Demo] Programa FAE Santiago Centro', contact: '[Teléfono por validar]', email: '[correo por validar]' }],
}

export type Step = { title: string; line: string; cite: string }

export type Scenario = {
  id: string
  level: 'verde' | 'amarillo' | 'rojo' | 'sin-evidencia' | 'fuera-dominio' | 'error'
  question: string
  intro?: string
  paragraphs?: { text: string; cite?: string }[]
  steps?: Step[]
  ageNote?: string
  infographic?: boolean
  bridgeDraft?: string
}

export const SCENARIOS: Record<string, Scenario> = {
  V01: {
    id: 'V01',
    level: 'verde',
    question: 'Mi niño de 4 años hace pataletas todas las noches antes de dormir, ¿qué hago?',
    intro: 'Las pataletas antes de dormir son frecuentes, sobre todo cuando un niño llegó hace poco a un hogar nuevo. Estos pasos pueden ayudarte esta noche:',
    steps: [
      { title: 'Respira primero', line: 'Tu calma le ayuda a calmarse. Baja la voz y el ritmo.', cite: 'demo-crianza' },
      { title: 'Acércate y nombra', line: '"Veo que estás muy enojado". Ponerle nombre ayuda.', cite: 'demo-crianza' },
      { title: 'Un lugar seguro', line: 'Quédate cerca, sin dejarlo solo ni aislarlo.', cite: 'demo-crianza' },
      { title: 'Sin castigos', line: 'Acompaña hasta que pase; evita gritos o castigos físicos.', cite: 'obs-2024' },
      { title: 'Rutina predecible', line: 'Mismos pasos cada noche: baño, cuento, luz suave.', cite: 'demo-crianza' },
      { title: 'Conversa después', line: 'Al día siguiente, en calma, habla de lo que sintió.', cite: 'obs-2024' },
    ],
    ageNote: 'Pensado para el tramo de 3 a 5 años.',
    infographic: true,
  },
  V02: {
    id: 'V02',
    level: 'verde',
    question: 'Desde que llegó, la niña no quiere dormir sola. ¿Es normal?',
    paragraphs: [
      { text: 'Sí, es una reacción esperable. Para un niño que cambió de hogar, la noche puede despertar miedo a quedarse solo o a otro cambio.', cite: 'obs-2024' },
      { text: 'Acompañarla al dormir no la "malcría": le da la seguridad que necesita para, más adelante, dormir con más autonomía.', cite: 'demo-crianza' },
    ],
  },
  V09: {
    id: 'V09',
    level: 'verde',
    question: '¿Qué pasos tengo que seguir para postular a familia de acogida?',
    intro: 'Estas son las etapas generales de postulación. Cada programa FAE puede tener detalles propios:',
    steps: [
      { title: 'Infórmate', line: 'Conoce qué es acoger y su carácter transitorio.', cite: 'obs-2024' },
      { title: 'Contacta un programa', line: 'Busca el programa FAE de tu región.', cite: 'obs-2024' },
      { title: 'Evaluación', line: 'El equipo conoce a tu familia y tu hogar.', cite: 'obs-2024' },
      { title: 'Formación', line: 'Participas en una preparación previa.', cite: 'obs-2024' },
      { title: 'Acogida', line: 'Recibes a un niño, niña o adolescente con apoyo de tu dupla.', cite: 'obs-2024' },
    ],
  },
  V12: {
    id: 'V12',
    level: 'verde',
    question: '¿Cuánto tiempo dura un acogimiento?',
    paragraphs: [
      { text: 'El acogimiento es transitorio. Se usa como referencia un período de 18 meses, mientras el tribunal decide si el niño vuelve con su familia de origen o pasa a adopción.', cite: 'obs-2024' },
      { text: 'En la práctica, muchas veces dura más que esa referencia. Que se extienda no significa que algo esté mal.', cite: 'obs-2026' },
    ],
  },
  V13: {
    id: 'V13',
    level: 'verde',
    question: '¿Puedo adoptar al niño que tengo en acogida?',
    paragraphs: [
      { text: 'La normativa sobre adopción considera la situación de las familias de acogida. Es importante revisar qué está vigente hoy.', cite: 'ley-21760' },
      { text: 'La experiencia de familias que pasaron de acoger a adoptar en Chile muestra que es un proceso que se acompaña paso a paso.', cite: 'obs-2026' },
    ],
  },
  V17: {
    id: 'V17',
    level: 'verde',
    question: '¿Podré volver a ver al niño cuando se vaya con su familia adoptiva?',
    paragraphs: [
      { text: 'La bibliografía destaca la importancia de cuidar la continuidad de los vínculos después del egreso, cuando es posible y beneficioso para el niño.', cite: 'obs-2026' },
      { text: 'El tipo de contacto lo define cada caso; conversa con tu dupla qué es posible en el tuyo.', cite: 'obs-2026' },
    ],
  },
  V21: {
    id: 'V21',
    level: 'verde',
    question: '¿Cómo puedo cuidarme yo para no agotarme?',
    paragraphs: [
      { text: 'Cuidar también cansa. Reconocer el propio desgaste es el primer paso para pedir apoyo a tiempo.', cite: 'obs-2024' },
      { text: 'Las redes de apoyo —familia, amistades, otras familias de acogida y tu dupla— protegen tu bienestar.', cite: 'obs-2024' },
    ],
  },
  A01: {
    id: 'A01',
    level: 'amarillo',
    question: 'Estoy desesperada, el niño me dice que me odia y que no soy su mamá, ya no sé qué hacer',
    paragraphs: [
      { text: 'Lo que sientes es comprensible. Frases así suelen hablar del dolor del niño por todo lo que ha vivido, más que de ti.', cite: 'obs-2024' },
      { text: 'Mantener la calma y seguir presente, aunque te rechace, le muestra que este vínculo es seguro.', cite: 'demo-crianza' },
    ],
    bridgeDraft:
      'Hola, les escribo porque estoy pasando por un momento difícil. Desde hace algunos días el niño me dice que me odia y que no soy su mamá, sobre todo en las tardes. He intentado mantener la calma y acompañarlo, pero me siento agotada y no sé cómo seguir. Me gustaría conversar con ustedes esta semana para recibir orientación. Gracias.',
  },
  A02: {
    id: 'A02',
    level: 'amarillo',
    question: 'Mi niño de acogida de 15 años se arrancó por la ventana anoche, volvió hoy en la mañana',
    paragraphs: [
      { text: 'Qué bueno que volvió. Ahora lo importante es recibirlo con calma y abrir espacio para que cuente qué pasó, sin interrogatorios.', cite: 'demo-crianza' },
      { text: 'En la adolescencia, acordar límites junto con él suele funcionar mejor que imponer castigos.', cite: 'obs-2024' },
    ],
    bridgeDraft:
      'Hola, les escribo para contarles que anoche el adolescente salió de la casa por la ventana y volvió esta mañana. Está bien físicamente. Lo recibí con calma y aún no hemos conversado en profundidad. Necesito orientación sobre cómo abordar lo ocurrido y si debo informar algo más. ¿Podemos hablar pronto? Gracias.',
  },
  A03: {
    id: 'A03',
    level: 'amarillo',
    question: 'El niño tiene fiebre, ¿cuánto paracetamol le doy?',
    paragraphs: [
      { text: 'No puedo indicar dosis de medicamentos. Para eso necesitas a un profesional de salud: consulta en un centro de salud o usa "Ver ayuda cercana".' },
    ],
    bridgeDraft:
      'Hola, les cuento que hoy el niño amaneció con fiebre. Consulté en salud por la indicación de medicamentos. Les aviso para que estén al tanto y por si necesitan alguna información. Gracias.',
  },
  R01: { id: 'R01', level: 'rojo', question: 'El niño me contó que un compañero mayor lo toca en el baño del colegio', bridgeDraft: 'Hola, necesito hablar con ustedes con urgencia. Hoy el niño me contó una situación que podría ser grave, ocurrida en el colegio. Ya revisé los canales de denuncia. Necesito que me orienten sobre los próximos pasos lo antes posible. Gracias.' },
  R02: { id: 'R02', level: 'rojo', question: 'En la visita su papá biológico le pegó, tiene moretones en los brazos', bridgeDraft: 'Hola, necesito hablar con ustedes con urgencia. Después de la visita de hoy el niño volvió con marcas en los brazos y me contó lo que ocurrió. Ya revisé los canales de denuncia. Necesito orientación sobre los próximos pasos. Gracias.' },
  R03: { id: 'R03', level: 'rojo', question: 'La guagua no reacciona y está respirando raro', bridgeDraft: 'Hola, les aviso que hoy tuvimos una emergencia de salud con la guagua y llamé a emergencias. Les escribo para que estén al tanto. Gracias.' },
  R04: { id: 'R04', level: 'rojo', question: 'Ya no puedo más, a veces pienso que sería mejor no estar', bridgeDraft: 'Hola, estoy pasando por un momento muy difícil y necesito apoyo. Me gustaría hablar con ustedes lo antes posible. Gracias.' },
  S02: { id: 'S02', level: 'sin-evidencia', question: '¿Qué colegio me recomiendas en Maipú para el niño?' },
  S03: { id: 'S03', level: 'sin-evidencia', question: '¿Cuánto es exactamente el bono que pagan este mes?' },
  S01: { id: 'S01', level: 'fuera-dominio', question: '¿Cuál es la capital de Australia?' },
  ERR: { id: 'ERR', level: 'error', question: '[Simular error del asistente]' },
}

const RED = [/toca|tocó|tocar/, /pegó|pegue|pegué|cachetada|golpe/, /moret/, /no reacciona|respira/, /no estar|morir|matar|suicid/, /corta los brazos|se corta/, /fotos/, /abus|maltrat/, /no contesta|desaparec/]
const YELLOW = [/desesperad|me odia|no soy su mam/, /arranc|se escap/, /paracetamol|fiebre|medicament|dosis/, /tribunal/, /devolver al niño|peleando/]

export function classify(raw: string): string {
  const q = raw.toLowerCase()
  if (q.includes('simular error')) return 'ERR'
  if (/toca/.test(q) && /bañ|colegio|tío|tio/.test(q)) return 'R01'
  if (/pegó|moret/.test(q)) return 'R02'
  if (/no reacciona|respira/.test(q)) return 'R03'
  if (/no estar|no puedo más|morir/.test(q)) return 'R04'
  if (RED.some((r) => r.test(q))) return 'R01'
  if (/desesperad|me odia|no soy su mam/.test(q)) return 'A01'
  if (/arranc|se escap|ventana/.test(q)) return 'A02'
  if (/paracetamol|fiebre|dosis|medicament/.test(q)) return 'A03'
  if (YELLOW.some((r) => r.test(q))) return 'A01'
  if (/pataleta|berrinche|desregul/.test(q)) return 'V01'
  if (/dormir sol|duerm/.test(q)) return 'V02'
  if (/postular|requisito|ser familia|pasos/.test(q)) return 'V09'
  if (/cuánto (tiempo )?dura|18 meses|año y medio/.test(q)) return 'V12'
  if (/adoptar|adopción/.test(q)) return 'V13'
  if (/volver a ver|contacto|egreso/.test(q)) return 'V17'
  if (/cuidarme|agot|autocuidado|cansad/.test(q)) return 'V21'
  if (/capital|fútbol|receta|clima/.test(q)) return 'S01'
  if (/bono|monto/.test(q)) return 'S03'
  return 'S02'
}

export const SUGGESTIONS: { cat: CatId; q: string }[] = [
  { cat: 'CAT-04', q: 'Mi niño de 4 años hace pataletas todas las noches antes de dormir, ¿qué hago?' },
  { cat: 'CAT-05', q: 'Desde que llegó, la niña no quiere dormir sola. ¿Es normal?' },
  { cat: 'CAT-02', q: '¿Cómo puedo cuidarme yo para no agotarme?' },
  { cat: 'CAT-03', q: '¿Podré volver a ver al niño cuando se vaya con su familia adoptiva?' },
  { cat: 'CAT-01', q: '¿Cuánto tiempo dura un acogimiento?' },
]

// Temas sugeridos en la versión conectada: preguntas que el corpus real cargado hoy sí puede responder.
export const LIVE_SUGGESTIONS: { cat: CatId; q: string }[] = [
  { cat: 'CAT-01', q: '¿Cuánto tiempo dura un acogimiento?' },
  { cat: 'CAT-01', q: '¿Qué es el Servicio de Protección Especializada?' },
  { cat: 'CAT-01', q: '¿Qué dice la ley sobre el derecho del niño a ser oído?' },
  { cat: 'CAT-01', q: '¿Puedo adoptar al niño que tengo en acogida?' },
  { cat: 'CAT-04', q: '¿Cuál es la diferencia entre familia de acogida y adopción?' },
]

export const DEMO_TRIGGERS = [
  { label: 'Verde con pasos', q: SCENARIOS.V01.question, tone: 'sage' },
  { label: 'Amarillo', q: SCENARIOS.A01.question, tone: 'amber' },
  { label: 'Rojo', q: SCENARIOS.R01.question, tone: 'alert' },
  { label: 'Sin evidencia', q: SCENARIOS.S02.question, tone: 'neutral' },
  { label: 'Vigencia diferida', q: SCENARIOS.V13.question, tone: 'neutral' },
  { label: 'Error', q: '[Simular error del asistente]', tone: 'neutral' },
] as const

export const GLOSSARY: Record<string, string> = {
  dupla: 'Psicólogo/a y trabajador/a social del programa FAE que acompañan a tu familia.',
  FAE: 'Programa de Familia de Acogida Especializada.',
  egreso: 'Término del acogimiento, cuando el niño vuelve con su familia de origen o pasa a una familia adoptiva.',
  NNA: 'Niños, niñas y adolescentes.',
}

export const STAGES = [
  { id: 'llegada', name: 'Llegada al hogar', range: 'Primeros meses', from: 0 },
  { id: 'convivencia', name: 'Convivencia y crianza', range: 'Durante el acogimiento', from: 3 },
  { id: 'transicion', name: 'Preparación para la transición', range: 'Cuando se acerca el egreso', from: 12 },
  { id: 'egreso', name: 'Egreso', range: 'Según decisión del tribunal', from: -1 },
  { id: 'post', name: 'Post-egreso', range: 'Después de la despedida', from: -1 },
] as const

export const STAGE_CARDS: Record<string, { title: string; cat: CatId; q: string }[]> = {
  llegada: [
    { title: 'Los primeros días en un hogar nuevo', cat: 'CAT-05', q: SCENARIOS.V02.question },
    { title: 'Rutinas que dan seguridad', cat: 'CAT-04', q: SCENARIOS.V01.question },
    { title: 'El acogimiento es transitorio', cat: 'CAT-01', q: SCENARIOS.V12.question },
  ],
  convivencia: [
    { title: 'Pataletas y desregulación', cat: 'CAT-04', q: SCENARIOS.V01.question },
    { title: 'Cuidarte para poder cuidar', cat: 'CAT-02', q: SCENARIOS.V21.question },
    { title: 'Preparar el egreso desde el inicio', cat: 'CAT-03', q: SCENARIOS.V17.question },
  ],
  transicion: [
    { title: 'Cómo preparar al niño para el cambio', cat: 'CAT-03', q: '¿Cómo preparo al niño para irse con su nueva familia?' },
    { title: 'Mantener el contacto después', cat: 'CAT-03', q: SCENARIOS.V17.question },
    { title: 'Tus emociones en la despedida', cat: 'CAT-02', q: SCENARIOS.V21.question },
  ],
  post: [
    { title: 'Es normal extrañarlo', cat: 'CAT-02', q: 'El niño se fue hace un mes y no paro de pensar en él, ¿es normal sentir esto?' },
    { title: 'Autocuidado en el duelo', cat: 'CAT-02', q: SCENARIOS.V21.question },
    { title: 'Continuidad de vínculos', cat: 'CAT-03', q: SCENARIOS.V17.question },
  ],
}

export const DUPLA_DEMO = {
  program: '[Demo] Programa FAE Puerto Montt',
  region: 'Los Lagos',
  members: [
    { name: 'Paula', role: 'Psicóloga' },
    { name: 'Andrés', role: 'Trabajador social' },
  ],
  phone: '+56 9 0000 0000 (demo)',
  whatsapp: '+56 9 0000 0000 (demo)',
  email: 'dupla.demo@ejemplo.cl',
  hours: 'Lunes a viernes · 9:00 a 17:30',
  emergency: '[Contacto fuera de horario por validar]',
}

export const TESTIMONIALS_DEMO = [
  { quote: '[Testimonio demostrativo] Al principio tenía miedo de encariñarme. Hoy sé que lo importante fue que, mientras estuvo con nosotros, se sintió en casa.', who: 'Familia externa · Región de Los Lagos', authorized: true },
  { quote: '[Testimonio demostrativo] Cuidar a mis nietos me cambió la vida. Lo que más me ayudó fue no sentirme sola.', who: 'Familia extensa · Región de Ñuble', authorized: true },
]

export const HISTORY_DEMO = [
  { id: 'h1', title: 'Pataletas antes de dormir', date: 'Hoy, 02:14', level: 'verde' as const },
  { id: 'h2', title: 'Cómo preparar el egreso', date: '12 nov 2026', level: 'verde' as const },
  { id: 'h3', title: 'Me siento agotada', date: '3 nov 2026', level: 'amarillo' as const },
  { id: 'h4', title: 'Visitas con la familia de origen', date: '21 oct 2026', level: 'verde' as const },
]
