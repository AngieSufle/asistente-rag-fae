import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { classify, SCENARIOS, SOURCES, type Channel } from '../data/content'
import type { Role } from '../data/admin'
import { loadChannels, RateLimitError, registerSource, sendFeedback, streamChat, type ApiMsg, type FeedbackMotivo } from '../live/api'

export type Area = 'open' | 'family' | 'admin'

export type Screen =
  // Modo abierto
  | 'welcome' | 'chat' | 'apply' | 'fae' | 'testimonials' | 'about' | 'state-offline-full'
  // Modo familia
  | 'activate' | 'invite-expired' | 'invite-used' | 'verify' | 'consent' | 'login' | 'recover' | 'session-expired'
  | 'profile' | 'home' | 'timeline' | 'dupla' | 'history' | 'settings' | 'more'
  // Backoffice
  | 'admin-login' | 'admin-2fa' | 'dashboard' | 'docs' | 'doc-upload' | 'doc-edit' | 'channels' | 'review' | 'media'
  | 'duplas' | 'invitations' | 'dupla-contact' | 'gaps' | 'users' | 'params' | 'eval' | 'audit'

export type Overlay =
  | null
  | { type: 'help'; zone?: boolean }
  | { type: 'cite'; id: string }
  | { type: 'bridge'; scenario: string }
  | { type: 'limits' }
  | { type: 'zone' }
  | { type: 'nearby' }
  | { type: 'confirm-clear' }
  | { type: 'confirm-delete-account' }
  | { type: 'download' }
  | { type: 'not-useful'; msgId: string }
  | { type: 'new-invite' }
  | { type: 'confirm-retire'; docId: string }
  | { type: 'infographic' }

/** Respuesta real del backend RAG (modo live). */
export type LiveAnswer = {
  status: 'streaming' | 'done'
  level: 'verde' | 'amarillo' | 'rojo' | 'sin-evidencia' | 'fuera-dominio' | 'error'
  text: string
  /** cites[n-1] = clave en SOURCES de la fuente [n] */
  cites: string[]
}

export type Msg = {
  id: string
  role: 'user' | 'assistant'
  text?: string
  scenario?: string
  kind?: 'answer' | 'offline' | 'limit'
  rating?: 'up' | 'down'
  live?: LiveAnswer
}

export type Profile = { start: string; age: string; type: string; egresado?: boolean } | null

export type ProtoState = {
  area: Area
  screen: Screen
  overlay: Overlay
  messages: Msg[]
  pending: boolean
  limitsAccepted: boolean
  profile: Profile
  linked: boolean
  role: Role
  sim: { offline: boolean; down: boolean; rateLimit: boolean }
  toast: { text: string; tone?: 'success' | 'error' } | null
  draftInput: string
  textScale: number
}

export const DEFAULT_STATE: ProtoState = {
  area: 'open',
  screen: 'welcome',
  overlay: null,
  messages: [],
  pending: false,
  limitsAccepted: false,
  profile: { start: 'Octubre 2025', age: '3 a 5 años', type: 'Externo' },
  linked: true,
  role: 'curador',
  sim: { offline: false, down: false, rateLimit: false },
  toast: null,
  draftInput: '',
  textScale: 1,
}

let seq = 0
const nid = () => `m${Date.now().toString(36)}${seq++}`

type Ctx = ProtoState & {
  set: (p: Partial<ProtoState>) => void
  go: (screen: Screen, area?: Area) => void
  open: (o: Overlay) => void
  close: () => void
  ask: (q: string) => void
  rate: (id: string, r: 'up' | 'down') => void
  clearChat: () => void
  notify: (text: string, tone?: 'success' | 'error') => void
  embedded: boolean
  /** true = conectado al backend RAG real; false = prototipo con escenarios simulados */
  live: boolean
  liveChannels: Channel[] | null
  /** Conversación en el formato de la API (para el Puente a la dupla). */
  history: () => ApiMsg[]
  /** Envía la calificación de una respuesta (solo modo live). */
  feedback: (msgId: string, util: boolean, motivo?: FeedbackMotivo) => void
}

const ProtoCtx = createContext<Ctx | null>(null)

export function useProto() {
  const c = useContext(ProtoCtx)
  if (!c) throw new Error('useProto fuera de ProtoProvider')
  return c
}

export type ProtoApi = { set: (p: Partial<ProtoState>) => void; get: () => ProtoState }

const toApi = (messages: Msg[]): ApiMsg[] =>
  messages.flatMap((m): ApiMsg[] => {
    if (m.role === 'user') return m.text ? [{ rol: 'usuario', texto: m.text }] : []
    return m.live?.text ? [{ rol: 'asistente', texto: m.live.text }] : []
  })

export function ProtoProvider({ initial, children, embedded = false, live = false, onNavigate, onReady }: { initial?: Partial<ProtoState>; children: ReactNode; embedded?: boolean; live?: boolean; onNavigate?: (s: ProtoState) => void; onReady?: (api: ProtoApi) => void }) {
  const [state, setState] = useState<ProtoState>(() => ({ ...DEFAULT_STATE, ...initial }))
  const [liveChannels, setLiveChannels] = useState<Channel[] | null>(null)

  useEffect(() => {
    if (!live) return
    let active = true
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 5000)
    loadChannels(controller.signal)
      .catch(() => [])
      .then((channels) => {
        if (active) setLiveChannels(channels)
      })
      .finally(() => window.clearTimeout(timeout))
    return () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [live])
  const stateRef = useRef(state)
  stateRef.current = state
  const timers = useRef<number[]>([])
  const epoch = useRef(0) // se incrementa al borrar la conversación: ignora respuestas en vuelo
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // Permite que el lanzador de flujos reinicie el prototipo.
  const initKey = JSON.stringify(initial ?? {})
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setState({ ...DEFAULT_STATE, ...initial })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initKey])

  useEffect(() => {
    onNavigate?.(state)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  const set = useCallback((p: Partial<ProtoState>) => setState((s) => ({ ...s, ...p })), [])
  useEffect(() => {
    onReady?.({ set, get: () => stateRef.current })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const notify = useCallback((text: string, tone?: 'success' | 'error') => {
    setState((s) => ({ ...s, toast: { text, tone } }))
    timers.current.push(window.setTimeout(() => setState((s) => ({ ...s, toast: null })), 2600))
  }, [])

  /** Consulta real al backend RAG: semáforo → recuperación → respuesta en streaming con citas. */
  const askLive = useCallback((text: string) => {
    const s = stateRef.current
    const user: Msg = { id: nid(), role: 'user', text }
    const answerId = nid()
    const my = epoch.current
    const history = toApi([...s.messages, user])
    const p = s.area === 'family' && s.profile ? { tramo: s.profile.age, tipo: s.profile.type } : null
    setState((t) => ({ ...t, draftInput: '', pending: true, messages: [...t.messages, user] }))

    let answer: LiveAnswer = { status: 'streaming', level: 'verde', text: '', cites: [] }
    const show = (patch: Partial<LiveAnswer>, stopThinking = true) => {
      if (epoch.current !== my) return
      answer = { ...answer, ...patch }
      const msg: Msg = { id: answerId, role: 'assistant', kind: 'answer', live: answer }
      setState((t) => {
        const exists = t.messages.some((m) => m.id === answerId)
        return { ...t, pending: stopThinking ? false : t.pending, messages: exists ? t.messages.map((m) => (m.id === answerId ? msg : m)) : [...t.messages, msg] }
      })
    }

    streamChat(history, p, (ev) => {
      if (ev.tipo === 'meta') show({ level: ev.nivel, cites: ev.fuentes.map(registerSource) }, ev.nivel === 'rojo')
      else if (ev.tipo === 'token') show({ text: answer.text + ev.texto })
      else if (ev.tipo === 'reemplazar') show({ text: ev.texto })
      else {
        const level = ev.estado === 'sin_evidencia' ? 'sin-evidencia' : ev.estado === 'fuera_de_tema' ? 'fuera-dominio' : ev.estado === 'error' ? 'error' : answer.level
        show({ status: 'done', level })
      }
    }).catch((e) => {
      if (epoch.current !== my) return
      if (e instanceof RateLimitError) {
        setState((t) => ({ ...t, pending: false, messages: [...t.messages, { id: answerId, role: 'assistant', kind: 'limit' }] }))
      } else {
        show({ status: 'done', level: 'error' })
      }
    })
  }, [])

  const ask = useCallback((q: string) => {
    const text = q.trim()
    if (!text) return
    if (live) return askLive(text)
    const s = stateRef.current
    const user: Msg = { id: nid(), role: 'user', text }
    const append = (...m: Msg[]) => setState((t) => ({ ...t, draftInput: '', messages: [...t.messages, ...m] }))
    if (s.sim.offline) return append(user, { id: nid(), role: 'assistant', kind: 'offline' })
    if (s.sim.rateLimit) return append(user, { id: nid(), role: 'assistant', kind: 'limit' })
    const sc = s.sim.down ? 'ERR' : classify(text)
    // Rojo: sale del flujo antes de consultar la bibliografía (sin "Buscando…").
    if (SCENARIOS[sc]?.level === 'rojo') return append(user, { id: nid(), role: 'assistant', scenario: sc, kind: 'answer' })
    setState((t) => ({ ...t, draftInput: '', pending: true, messages: [...t.messages, user] }))
    const answerId = nid()
    timers.current.push(
      window.setTimeout(() => {
        setState((t) => ({ ...t, pending: false, messages: [...t.messages, { id: answerId, role: 'assistant', scenario: sc, kind: 'answer' }] }))
      }, 1500),
    )
  }, [live, askLive])

  const history = useCallback(() => toApi(stateRef.current.messages), [])
  const feedback = useCallback(
    (msgId: string, util: boolean, motivo?: FeedbackMotivo) => {
      if (!live) return
      const msg = stateRef.current.messages.find((m) => m.id === msgId)
      const fuente = msg?.live?.cites.find((key) => SOURCES[key])
      sendFeedback({ util, motivo, categoria: fuente ? SOURCES[fuente].cat : undefined })
    },
    [live],
  )

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      embedded,
      live,
      liveChannels,
      history,
      feedback,
      set,
      notify,
      ask,
      go: (screen, area) => setState((s) => ({ ...s, screen, area: area ?? s.area, overlay: null })),
      open: (overlay) => setState((s) => ({ ...s, overlay })),
      close: () => setState((s) => ({ ...s, overlay: null })),
      rate: (id, r) => setState((s) => ({ ...s, messages: s.messages.map((m) => (m.id === id ? { ...m, rating: r } : m)) })),
      clearChat: () => {
        epoch.current++
        setState((s) => ({ ...s, messages: [], pending: false, overlay: null }))
      },
    }),
    [state, embedded, live, liveChannels, history, feedback, set, notify, ask],
  )

  return <ProtoCtx.Provider value={value}>{children}</ProtoCtx.Provider>
}

/** Construye mensajes estáticos para las galerías. */
export function convo(...ids: string[]): Msg[] {
  return ids.flatMap((id) => [
    { id: `u-${id}`, role: 'user' as const, text: SCENARIOS[id].question },
    { id: `a-${id}`, role: 'assistant' as const, scenario: id, kind: 'answer' as const },
  ])
}
