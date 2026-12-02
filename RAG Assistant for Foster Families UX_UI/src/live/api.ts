// Conexión del prototipo con el backend RAG (FastAPI). Solo se usa en modo "live".
import { SOURCES, type CatId, type Channel, type Source, type Vigencia } from '../data/content'

export type ApiSource = {
  n: number
  id: number
  tipo: string
  doc_id: string
  titulo: string
  autores: string | null
  anio: number
  pagina: number | null
  seccion: string
  url: string | null
  vigencia: Vigencia
  nota_vigencia: string | null
  categoria: CatId
  similitud: number
  extracto: string
}

export type ChatEvent =
  | { tipo: 'meta'; nivel: 'verde' | 'amarillo' | 'rojo'; canales: unknown[]; fuentes: ApiSource[]; puente: boolean }
  | { tipo: 'token'; texto: string }
  | { tipo: 'reemplazar'; texto: string }
  | { tipo: 'fin'; estado: 'ok' | 'rojo' | 'sin_evidencia' | 'fuera_de_tema' | 'error' }

export type ApiMsg = { rol: 'usuario' | 'asistente'; texto: string }

export class RateLimitError extends Error {}

/** Envía la conversación y entrega los eventos SSE a medida que llegan (respuesta en streaming). */
export async function streamChat(mensajes: ApiMsg[], perfil: Record<string, string> | null, onEvent: (e: ChatEvent) => void) {
  const r = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mensajes, perfil }),
  })
  if (r.status === 429) throw new RateLimitError()
  if (!r.ok || !r.body) throw new Error(`HTTP ${r.status}`)
  const reader = r.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    let i: number
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const raw = buf.slice(0, i)
      buf = buf.slice(i + 2)
      if (raw.startsWith('data:')) onEvent(JSON.parse(raw.slice(5)) as ChatEvent)
    }
  }
}

export async function fetchBridge(mensajes: ApiMsg[]): Promise<string> {
  const r = await fetch('/api/puente', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mensajes }),
  })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return (await r.json()).borrador as string
}

export const FEEDBACK_MOTIVOS = ['No respondió mi duda', 'Muy general', 'Difícil de entender', 'Información incompleta', 'Otro motivo'] as const
export type FeedbackMotivo = (typeof FEEDBACK_MOTIVOS)[number]

export function sendFeedback({ util, motivo, categoria }: { util: boolean; motivo?: FeedbackMotivo; categoria?: CatId }) {
  return fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ util, motivo, categoria }) }).catch(() => {})
}

/** Los canales de ayuda vienen siempre de la configuración del backend (nunca del modelo). */
export async function loadChannels(signal: AbortSignal): Promise<Channel[]> {
  const r = await fetch('/api/canales', { signal })
  if (!r.ok) return []
  const rows = (await r.json()) as { id: string; nombre: string; telefono: string; para: string; horario: string; tipo: string; validado: boolean }[]
  if (!Array.isArray(rows)) return []
  return rows
    .filter((c) => c && typeof c.id === 'string' && typeof c.nombre === 'string' &&
      typeof c.telefono === 'string' && c.telefono && typeof c.para === 'string' && typeof c.horario === 'string')
    .map((c) => ({
      id: c.id,
      name: c.nombre,
      purpose: c.para,
      hours: c.horario,
      phone: c.telefono,
      level: (['vital', 'denuncia', 'salud-mental', 'regional'].includes(c.tipo) ? c.tipo : 'denuncia') as Channel['level'],
      validated: c.validado === true,
    }))
}

/* ---------- Fuentes reales → registro que usan los chips de cita y la hoja de cita ---------- */
const TIPOS: Record<string, string> = {
  normativa: 'Normativa',
  observatorio: 'Publicación del Observatorio',
  orientacion_tecnica: 'Orientación técnica',
  investigacion_nacional: 'Investigación nacional',
  iberoamericana: 'Literatura iberoamericana',
  internacional: 'Literatura internacional',
  guia_practica: 'Guía práctica',
}

function shortName(f: ApiSource) {
  const ley = f.titulo.match(/^Ley\s+(\d+\.\d+)/i)
  if (ley) return `Ley ${ley[1]}`
  const first = (f.autores ?? '').split(/[/,]/)[0].trim()
  const name = first.length > 26 ? `${first.slice(0, 25)}…` : first
  return `${name || 'Fuente'}, ${f.anio}`
}

/** Registra una fuente devuelta por el backend y retorna la clave para `SOURCES`. */
export function registerSource(f: ApiSource): string {
  const key = `live-${f.id}`
  const s: Source = {
    id: f.doc_id,
    short: shortName(f),
    title: f.titulo,
    authors: f.autores ?? '',
    year: f.anio,
    page: f.pagina ?? undefined,
    cat: f.categoria,
    type: TIPOS[f.tipo] ?? 'Documento',
    vigencia: f.vigencia,
    vigenciaNote: f.nota_vigencia ?? undefined,
    url: f.url ?? undefined,
    excerpt: f.extracto,
    demoExcerpt: false,
  }
  SOURCES[key] = s
  return key
}
