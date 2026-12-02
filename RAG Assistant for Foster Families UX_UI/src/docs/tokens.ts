// Espejo de los tokens definidos en src/index.css, para documentación y handoff.
export const COLOR_GROUPS: { name: string; desc: string; tokens: { token: string; hex: string; use: string }[] }[] = [
  {
    name: 'Neutros cálidos',
    desc: 'Fondos, superficies, bordes y texto.',
    tokens: [
      { token: 'canvas', hex: '#faf8f5', use: 'Fondo de la app' },
      { token: 'surface', hex: '#ffffff', use: 'Tarjetas, hojas, barras' },
      { token: 'sand-100', hex: '#efeae2', use: 'Fondos sutiles, skeleton' },
      { token: 'sand-200', hex: '#e3dcd1', use: 'Bordes de tarjeta' },
      { token: 'sand-300', hex: '#cfc6b8', use: 'Bordes de campo' },
      { token: 'ink-muted', hex: '#66747b', use: 'Texto secundario y ayudas' },
      { token: 'ink-soft', hex: '#4a5960', use: 'Texto de párrafo secundario' },
      { token: 'ink', hex: '#1d2a30', use: 'Texto principal' },
    ],
  },
  {
    name: 'Petróleo · confianza',
    desc: 'Color primario: acciones, enlaces, foco, mensajes de la persona.',
    tokens: [
      { token: 'petrol-50', hex: '#eaf3f4', use: 'Fondo de chips de cita, selección' },
      { token: 'petrol-100', hex: '#d3e6e9', use: 'Anillo de foco suave' },
      { token: 'petrol-500', hex: '#1f6f7d', use: 'Contorno de foco, íconos' },
      { token: 'petrol-600', hex: '#155a67', use: 'Botón primario, burbuja usuario' },
      { token: 'petrol-700', hex: '#0f4652', use: 'Hover primario, texto enlace' },
      { token: 'petrol-800', hex: '#0b3640', use: 'Barra lateral backoffice' },
    ],
  },
  {
    name: 'Salvia · acompañamiento',
    desc: 'Orientación general, etapas, confirmaciones.',
    tokens: [
      { token: 'sage-50', hex: '#edf5ef', use: 'Fondo de orientación / éxito' },
      { token: 'sage-500', hex: '#3a7d5c', use: 'Íconos, gráficos' },
      { token: 'sage-700', hex: '#22553c', use: 'Texto sobre fondo salvia' },
    ],
  },
  {
    name: 'Semánticos · atención y riesgo',
    desc: 'Reservados para amarillo y rojo. Nunca decorativos.',
    tokens: [
      { token: 'amber-soft', hex: '#fff5dc', use: 'Fondo amarillo' },
      { token: 'amber-line', hex: '#e3b04b', use: 'Borde amarillo' },
      { token: 'amber-ink', hex: '#7a4d00', use: 'Texto amarillo' },
      { token: 'alert-soft', hex: '#fdeeec', use: 'Fondo rojo' },
      { token: 'alert-line', hex: '#e7a29b', use: 'Borde rojo' },
      { token: 'alert', hex: '#b42318', use: 'Botón Ayuda ahora, Llamar' },
      { token: 'alert-strong', hex: '#8f1c13', use: 'Texto rojo, hover' },
    ],
  },
]

function lum(hex: string) {
  const n = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

export const CONTRAST_PAIRS: { fg: string; bg: string; label: string }[] = [
  { fg: '#1d2a30', bg: '#faf8f5', label: 'ink / canvas' },
  { fg: '#4a5960', bg: '#ffffff', label: 'ink-soft / surface' },
  { fg: '#66747b', bg: '#ffffff', label: 'ink-muted / surface' },
  { fg: '#ffffff', bg: '#155a67', label: 'blanco / petrol-600' },
  { fg: '#0f4652', bg: '#eaf3f4', label: 'petrol-700 / petrol-50' },
  { fg: '#22553c', bg: '#edf5ef', label: 'sage-700 / sage-50' },
  { fg: '#7a4d00', bg: '#fff5dc', label: 'amber-ink / amber-soft' },
  { fg: '#1d2a30', bg: '#fff5dc', label: 'ink / amber-soft' },
  { fg: '#8f1c13', bg: '#fdeeec', label: 'alert-strong / alert-soft' },
  { fg: '#ffffff', bg: '#b42318', label: 'blanco / alert' },
]

export const TYPE_SCALE = [
  { name: 'Display', size: 42, lh: 1.15, weight: 600, use: 'Bienvenida (escritorio)' },
  { name: 'H1', size: 30, lh: 1.2, weight: 600, use: 'Título de pantalla (30 escritorio / 26 móvil)' },
  { name: 'H2', size: 20, lh: 1.3, weight: 600, use: 'Secciones' },
  { name: 'H3', size: 17, lh: 1.35, weight: 600, use: 'Títulos de tarjeta' },
  { name: 'Body L', size: 16, lh: 1.6, weight: 400, use: 'Respuestas del asistente, campos (evita zoom iOS)' },
  { name: 'Body', size: 15, lh: 1.5, weight: 400, use: 'Texto de interfaz' },
  { name: 'Small', size: 14, lh: 1.45, weight: 400, use: 'Tablas, descripciones' },
  { name: 'Caption', size: 12, lh: 1.4, weight: 500, use: 'Metadatos, ayudas (nunca para información crítica)' },
]

export const SPACING = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64]
export const RADII = [
  { name: 'sm', px: 8, use: 'Chips menores, código' },
  { name: 'control', px: 12, use: 'Botones, campos' },
  { name: 'card', px: 16, use: 'Tarjetas' },
  { name: 'sheet', px: 22, use: 'Hojas, burbujas de chat' },
  { name: 'full', px: 999, use: 'Ayuda ahora, chips, avatar' },
]

export const BREAKPOINTS = [
  { name: 'Base', min: '360 px', rule: 'Una columna. Navegación inferior. Hojas desde abajo. Ayuda ahora en la barra superior.' },
  { name: '@md · 448 px', min: '448 px', rule: 'Botones de hoja en fila. Insignia "Modo familia" visible.' },
  { name: '@3xl · 768 px', min: '768 px', rule: 'Hojas como modal centrado (máx. 576 px). Márgenes 32 px.' },
  { name: '@4xl · 896 px', min: '896 px', rule: 'Backoffice: barra lateral fija; tablas completas en vez de tarjetas. Línea de tiempo horizontal.' },
  { name: '@5xl · 1024 px', min: '1024 px', rule: 'Modo abierto/familia: navegación lateral (256 px); se oculta la inferior.' },
  { name: '@7xl · 1280 px', min: '1280 px', rule: 'Panel derecho de ayuda inmediata siempre visible (320 px). Diseño de referencia: 1440 px.' },
]
