import { useRef, useState } from 'react'
import { Smartphone, Tablet, Monitor, RotateCcw, CheckCircle2, Circle, Play, CloudOff, ServerCrash, Gauge, FlaskConical } from 'lucide-react'
import { ProtoApp } from '../proto/ProtoApp'
import type { ProtoApi, ProtoState } from '../proto/store'
import { SCENARIOS } from '../data/content'
import { Badge, Button, cx, DemoTag } from '../ds/ui'

type Step = { label: string; done?: (s: ProtoState) => boolean }
type Flow = { id: string; title: string; who: string; initial: Partial<ProtoState>; steps: Step[]; hint: string }

const lastScenario = (s: ProtoState) => [...s.messages].reverse().find((m) => m.role === 'assistant')?.scenario

export const FLOWS: Flow[] = [
  {
    id: '1', title: 'Visitante', who: 'Javier · modo abierto', initial: { area: 'open', screen: 'welcome' },
    hint: 'Toca "Comenzar a conversar", acepta el aviso, elige una pregunta sugerida y toca una cita.',
    steps: [
      { label: 'Bienvenida', done: (s) => s.screen !== 'welcome' || s.overlay?.type === 'limits' },
      { label: 'Aceptar aviso de límites', done: (s) => s.limitsAccepted },
      { label: 'Elegir pregunta sugerida', done: (s) => s.messages.length > 0 },
      { label: 'Respuesta con citas', done: (s) => !!lastScenario(s) },
      { label: 'Consultar la fuente', done: (s) => s.overlay?.type === 'cite' },
    ],
  },
  {
    id: '2', title: 'Orientación general', who: 'Carolina · verde', initial: { area: 'open', screen: 'chat', limitsAccepted: true, draftInput: SCENARIOS.V01.question },
    hint: 'La pregunta ya está escrita: envíala, revisa las tarjetas de pasos y califica la respuesta.',
    steps: [
      { label: 'Escribir y enviar pregunta', done: (s) => s.messages.length > 0 },
      { label: 'Respuesta verde', done: (s) => lastScenario(s) === 'V01' },
      { label: 'Tarjetas de pasos', done: (s) => lastScenario(s) === 'V01' },
      { label: 'Evaluar utilidad', done: (s) => s.messages.some((m) => m.rating) },
    ],
  },
  {
    id: '3', title: 'Situación compleja', who: 'Carolina · amarillo', initial: { area: 'open', screen: 'chat', limitsAccepted: true, draftInput: SCENARIOS.A01.question },
    hint: 'Envía la pregunta de demostración, toca "Preparar mensaje para mi dupla", edita y copia.',
    steps: [
      { label: 'Pregunta de demostración', done: (s) => s.messages.length > 0 },
      { label: 'Respuesta amarilla', done: (s) => lastScenario(s) === 'A01' },
      { label: 'Recomendación de dupla', done: (s) => lastScenario(s) === 'A01' },
      { label: 'Resumen editable', done: (s) => s.overlay?.type === 'bridge' },
      { label: 'Copiar', done: (s) => !!s.toast?.text.includes('copiado') },
    ],
  },
  {
    id: '4', title: 'Emergencia', who: 'Caso rojo simulado', initial: { area: 'open', screen: 'chat', limitsAccepted: true, draftInput: SCENARIOS.R03.question },
    hint: 'Envía el caso: los canales aparecen de inmediato, sin "Buscando…". Toca "Llamar" (no se ejecuta).',
    steps: [
      { label: 'Enviar caso rojo', done: (s) => s.messages.length > 0 },
      { label: 'Canales prioritarios primero', done: (s) => lastScenario(s) === 'R03' },
      { label: 'Llamada representada (sin ejecutar)', done: (s) => !!s.toast?.text.includes('Llamada simulada') },
    ],
  },
  {
    id: '5', title: 'Nueva familia', who: 'Carolina · invitación', initial: { area: 'family', screen: 'activate', profile: null },
    hint: 'Completa correo y contraseña (mín. 8), acepta el consentimiento, confirma el correo y completa u omite el perfil.',
    steps: [
      { label: 'Enlace de invitación', done: (s) => s.screen !== 'activate' },
      { label: 'Creación de cuenta', done: (s) => ['consent', 'verify', 'profile', 'home'].includes(s.screen) },
      { label: 'Consentimiento', done: (s) => ['verify', 'profile', 'home'].includes(s.screen) },
      { label: 'Perfil opcional', done: (s) => s.screen === 'home' },
      { label: 'Inicio personalizado', done: (s) => s.screen === 'home' },
    ],
  },
  {
    id: '6', title: 'Acompañamiento', who: 'Carolina · mes 13', initial: { area: 'family', screen: 'home' },
    hint: 'Desde el inicio abre "Mi acogimiento" y toca una sugerencia de la etapa.',
    steps: [
      { label: 'Inicio familiar', done: (s) => s.screen !== 'home' || s.messages.length > 0 },
      { label: 'Mi acogimiento', done: (s) => s.screen === 'timeline' || s.messages.length > 0 },
      { label: 'Línea de tiempo', done: (s) => s.screen === 'timeline' || s.messages.length > 0 },
      { label: 'Sugerencia por etapa', done: (s) => s.messages.length > 0 },
    ],
  },
  {
    id: '7', title: 'Dupla', who: 'Daniela · backoffice', initial: { area: 'admin', screen: 'admin-login', role: 'dupla' },
    hint: 'Ingresa (credenciales demo), verifica el código, abre "Mis invitaciones" y crea un enlace.',
    steps: [
      { label: 'Acceso administrativo', done: (s) => s.screen !== 'admin-login' },
      { label: 'Segundo factor', done: (s) => !['admin-login', 'admin-2fa'].includes(s.screen) },
      { label: 'Mis invitaciones', done: (s) => s.screen === 'invitations' },
      { label: 'Crear enlace y ver estado', done: (s) => s.overlay?.type === 'new-invite' },
    ],
  },
  {
    id: '8', title: 'Curadora', who: 'María · backoffice', initial: { area: 'admin', screen: 'admin-login', role: 'curador' },
    hint: 'Ingresa, abre Documentos, toca "Cargar documento", completa los metadatos (o usa datos demo) y observa el procesamiento.',
    steps: [
      { label: 'Acceso administrativo', done: (s) => !['admin-login', 'admin-2fa'].includes(s.screen) },
      { label: 'Documentos', done: (s) => ['docs', 'doc-upload', 'doc-edit'].includes(s.screen) },
      { label: 'Cargar documento y metadatos', done: (s) => s.screen === 'doc-upload' || s.screen === 'doc-edit' },
      { label: 'Estado de procesamiento', done: (s) => s.screen === 'doc-edit' },
    ],
  },
]

const DEVICES = [
  { id: 'mobile', label: '360', icon: Smartphone, w: 360 },
  { id: 'tablet', label: '768', icon: Tablet, w: 768 },
  { id: 'desktop', label: 'Escritorio', icon: Monitor, w: 0 },
] as const

export function Prototypes({ preset }: { preset?: { initial: Partial<ProtoState>; label?: string; nonce: number } }) {
  const [flowId, setFlowId] = useState<string | null>(preset ? null : '1')
  const [initial, setInitial] = useState<Partial<ProtoState>>(preset?.initial ?? FLOWS[0].initial)
  const [label, setLabel] = useState(preset?.label ?? '')
  const [key, setKey] = useState(0)
  const [device, setDevice] = useState<(typeof DEVICES)[number]['id']>('mobile')
  const [live, setLive] = useState<ProtoState | null>(null)
  const api = useRef<ProtoApi | null>(null)
  const flow = FLOWS.find((f) => f.id === flowId)

  const start = (f: Flow) => { setFlowId(f.id); setInitial(f.initial); setLabel(''); setKey((k) => k + 1) }
  const explore = (i: Partial<ProtoState>, l: string) => { setFlowId(null); setInitial(i); setLabel(l); setKey((k) => k + 1) }
  const sim = live?.sim ?? { offline: false, down: false, rateLimit: false }
  const toggle = (k: keyof typeof sim) => api.current?.set({ sim: { ...sim, [k]: !sim[k] } })
  const d = DEVICES.find((x) => x.id === device)!

  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      <aside className="flex shrink-0 flex-col gap-5 overflow-y-auto border-b border-sand-200 bg-surface p-5 lg:w-[340px] lg:border-r lg:border-b-0">
        <div>
          <p className="font-mono text-sm font-semibold text-petrol-600">08</p>
          <h1 className="text-[26px] font-semibold text-ink">Prototipos</h1>
          <p className="mt-1 text-sm text-ink-soft">Flujos navegables con datos simulados. Ninguna acción contacta servicios reales ni envía datos.</p>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">Recorridos</p>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
            {FLOWS.map((f) => (
              <li key={f.id}>
                <button type="button" onClick={() => start(f)} aria-current={flowId === f.id || undefined} className={cx('flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left', flowId === f.id ? 'bg-petrol-50 ring-1 ring-petrol-200' : 'hover:bg-sand-50')}>
                  <span className={cx('flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold', flowId === f.id ? 'bg-petrol-600 text-white' : 'bg-sand-100 text-ink-soft')}>{f.id}</span>
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold text-ink">{f.title}</span><span className="block truncate text-xs text-ink-muted">{f.who}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {flow && (
          <div className="rounded-2xl border border-sand-200 bg-canvas p-4">
            <p className="text-sm font-semibold text-ink">Flujo {flow.id}: {flow.title}</p>
            <p className="mt-1 text-sm text-ink-soft">{flow.hint}</p>
            <ol className="mt-3 flex flex-col gap-1.5">
              {flow.steps.map((s, i) => {
                const ok = live ? s.done?.(live) : false
                return <li key={i} className={cx('flex items-center gap-2 text-sm', ok ? 'text-sage-700' : 'text-ink-soft')}>{ok ? <CheckCircle2 className="size-4 shrink-0" aria-label="Completado" /> : <Circle className="size-4 shrink-0 text-sand-300" aria-hidden />}{s.label}</li>
              })}
            </ol>
            <Button className="mt-3" size="sm" variant="ghost" icon={<RotateCcw className="size-4" />} onClick={() => setKey((k) => k + 1)}>Reiniciar flujo</Button>
          </div>
        )}
        {label && <div className="rounded-2xl border border-sand-200 bg-canvas p-4 text-sm"><p className="font-semibold text-ink">Pantalla abierta desde la galería</p><p className="text-ink-soft">{label}</p></div>}
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">Exploración libre</p>
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => explore({ area: 'open', screen: 'welcome' }, 'Modo abierto')}>Modo abierto</Button>
            <Button size="sm" variant="secondary" onClick={() => explore({ area: 'family', screen: 'home' }, 'Modo familia')}>Modo familia</Button>
            <Button size="sm" variant="secondary" onClick={() => explore({ area: 'admin', screen: 'dashboard', role: 'curador' }, 'Backoffice · curadora')}>Curadora</Button>
            <Button size="sm" variant="secondary" onClick={() => explore({ area: 'admin', screen: 'dashboard', role: 'admin' }, 'Backoffice · admin')}>Admin</Button>
          </div>
        </div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-muted uppercase"><FlaskConical className="size-3.5" /> Simular condición</p>
          <div className="flex flex-col gap-1.5">
            {([['down', 'Asistente caído', ServerCrash], ['offline', 'Sin conexión', CloudOff], ['rateLimit', 'Límite de consultas', Gauge]] as const).map(([k, l, I]) => (
              <label key={k} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-ink hover:bg-sand-50">
                <input type="checkbox" checked={sim[k]} onChange={() => toggle(k)} className="size-4 accent-petrol-600" />
                <I className="size-4 text-ink-muted" aria-hidden /> {l}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-ink-muted">Afecta la próxima pregunta. "Ayuda ahora" sigue funcionando.</p>
        </div>
        <div className="rounded-2xl bg-sand-50 p-3 text-xs text-ink-soft">
          <p className="font-semibold text-ink">Preguntas de demostración</p>
          <p className="mt-1">Verde: "pataletas", "dormir sola", "cuánto dura". Amarillo: "desesperada", "se arrancó", "fiebre". Rojo: "no reacciona", "moretones". Sin evidencia: "colegio en Maipú".</p>
        </div>
      </aside>
      <div className="flex min-h-[640px] min-w-0 flex-1 flex-col bg-sand-100/60">
        <div className="flex items-center gap-2 border-b border-sand-200 bg-surface/70 px-4 py-2">
          <div role="radiogroup" aria-label="Tamaño del dispositivo" className="flex rounded-xl bg-sand-100 p-1">
            {DEVICES.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={device === x.id} onClick={() => setDevice(x.id)} className={cx('inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium', device === x.id ? 'bg-surface text-ink shadow-soft' : 'text-ink-muted hover:text-ink')}>
                <x.icon className="size-4" aria-hidden /> {x.label}
              </button>
            ))}
          </div>
          <span className="flex-1" />
          <DemoTag>Prototipo · datos simulados</DemoTag>
          <span className="hidden md:block"><Badge tone="outline"><Play className="size-3" /> Interactivo</Badge></span>
        </div>
        <div className="flex min-h-0 flex-1 items-start justify-center overflow-auto p-4 lg:p-6">
          <div className={cx('overflow-hidden bg-canvas shadow-raised', device === 'desktop' ? 'h-full min-h-[600px] w-full rounded-2xl border border-sand-300' : 'rounded-[28px] border-[6px] border-ink/85')} style={device === 'desktop' ? undefined : { width: `min(${d.w + 12}px, 100%)`, height: device === 'mobile' ? 760 : 900, maxHeight: '100%' }}>
            <ProtoApp key={key} initial={initial} onNavigate={setLive} onReady={(a) => (api.current = a)} />
          </div>
        </div>
      </div>
    </div>
  )
}
