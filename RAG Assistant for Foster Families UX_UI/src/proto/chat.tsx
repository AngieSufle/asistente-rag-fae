import { useEffect, useRef, useState } from 'react'
import {
  ArrowUp, BookOpen, Mic, ThumbsDown, ThumbsUp, Volume2, Square, SearchX, CloudOff, RotateCcw, MessageSquareHeart,
  Phone, MapPin, Leaf, AlertTriangle, OctagonAlert, Sparkles, Trash2, Info, ImageIcon, Clock, ShieldCheck, Compass,
} from 'lucide-react'
import { Badge, Button, cx, DemoTag, Checkbox } from '../ds/ui'
import { CATEGORIES, NATIONAL_CHANNELS, SCENARIOS, SOURCES, SUGGESTIONS, LIVE_SUGGESTIONS, DUPLA_DEMO, GLOSSARY, STAGE_CARDS, STAGES, type Channel, type Scenario } from '../data/content'
import { stageOf } from './stage'
import { useProto, type LiveAnswer, type Msg } from './store'
import { parseBlocks, plainText, type Inline } from '../live/parse'

/* ---------- Cita ---------- */
export function CitationChip({ id }: { id: string }) {
  const { open } = useProto()
  const s = SOURCES[id]
  if (!s) return null
  return (
    <button
      type="button"
      onClick={() => open({ type: 'cite', id })}
      className="mx-0.5 inline-flex min-h-7 items-center gap-1 rounded-full bg-petrol-50 px-2 py-0.5 align-baseline text-[13px] font-semibold text-petrol-700 ring-1 ring-petrol-100 ring-inset hover:bg-petrol-100"
      aria-label={`Ver fuente: ${s.title}, ${s.short}`}
    >
      <BookOpen className="size-3.5" aria-hidden />
      {s.short}
      {s.vigencia !== 'vigente' && <span className="ml-0.5 rounded-sm bg-amber-soft px-1 text-[11px] text-amber-ink">{s.vigencia === 'diferida' ? 'Vig. diferida' : 'Derogada'}</span>}
    </button>
  )
}

export function GlossaryTerm({ term, children }: { term: keyof typeof GLOSSARY | string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="underline decoration-petrol-500 decoration-dotted underline-offset-4">
        {children}
      </button>
      {open && (
        <span role="note" className="absolute top-full left-0 z-20 mt-1 block w-60 rounded-xl border border-sand-200 bg-surface p-3 text-sm text-ink shadow-raised">
          <b className="block text-petrol-700">{term}</b>
          {GLOSSARY[term]}
        </span>
      )}
    </span>
  )
}

/* ---------- Canales ---------- */
export function ChannelRow({ c, big }: { c: Channel; big?: boolean }) {
  const { notify, live } = useProto()
  const phone = c.phone?.replace(/[^\d*+]/g, '') ?? ''
  const canCall = c.validated === true && /^[+*]?\d+$/.test(phone)
  return (
    <li className={cx('flex items-center gap-3 rounded-2xl border bg-surface p-3', c.level === 'vital' ? 'border-alert-line' : 'border-sand-200')}>
      <div className={cx('flex size-11 shrink-0 items-center justify-center rounded-full', c.level === 'vital' ? 'bg-alert-soft text-alert' : 'bg-sand-100 text-ink-soft')}>
        <Phone className="size-5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 text-[16px] font-semibold text-ink">
          {c.name}
          {c.phone && <span className={cx('tabular-nums', c.validated ? 'text-alert-strong' : 'text-ink-muted')}>{c.phone}</span>}
        </p>
        <p className="text-sm leading-snug text-ink-soft">{c.purpose}</p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
          <Clock className="size-3.5" aria-hidden /> {c.hours}
          {!c.validated && <Badge tone="amber" className="ml-1">Por validar</Badge>}
        </p>
      </div>
      <Button
        variant={c.level === 'vital' ? 'help' : 'secondary'}
        size={big ? 'lg' : 'md'}
        icon={<Phone className="size-4" aria-hidden />}
        disabled={!canCall}
        onClick={() => {
          if (!canCall) return
          if (live) window.location.href = `tel:${phone}`
          else notify(`Llamada simulada a ${c.phone}. En la versión real se abre el marcador del teléfono.`)
        }}
        aria-label={`Llamar a ${c.name} ${c.phone ?? ''}`}
      >
        Llamar
      </Button>
    </li>
  )
}

export function NationalChannels({ big }: { big?: boolean }) {
  const { live, liveChannels } = useProto()
  const channels = live ? liveChannels : NATIONAL_CHANNELS
  if (!channels?.length) {
    return <p role="status" className="text-sm text-ink-soft">{channels === null ? 'Cargando canales de ayuda…' : 'Los canales de ayuda no están disponibles en este momento.'}</p>
  }
  return (
    <ul className="flex flex-col gap-2">
      {channels.map((c) => (
        <ChannelRow key={c.id} c={c} big={big} />
      ))}
    </ul>
  )
}

export function DuplaMini() {
  const { notify } = useProto()
  return (
    <div className="rounded-2xl border border-petrol-100 bg-petrol-50 p-3">
      <p className="text-xs font-semibold tracking-wide text-petrol-700 uppercase">Tu dupla</p>
      <p className="mt-0.5 text-[15px] font-semibold text-ink">{DUPLA_DEMO.members.map((m) => m.name).join(' y ')} · {DUPLA_DEMO.program}</p>
      <p className="text-sm text-ink-soft">{DUPLA_DEMO.hours}</p>
      <p className="text-sm text-ink-soft">Fuera de horario: {DUPLA_DEMO.emergency}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" icon={<Phone className="size-4" />} onClick={() => notify('Llamada simulada a tu dupla.')}>Llamar</Button>
        <Button size="sm" variant="secondary" icon={<MessageSquareHeart className="size-4" />} onClick={() => notify('WhatsApp simulado: no se envía nada.')}>WhatsApp</Button>
      </div>
    </div>
  )
}

/* ---------- Escuchar (lectura en voz alta del navegador) ---------- */
function useSpeak() {
  const [speaking, setSpeaking] = useState(false)
  const { notify } = useProto()
  const speak = (text: string) => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
    if (!synth) return notify('Tu navegador no permite lectura en voz alta.', 'error')
    if (speaking) {
      synth.cancel()
      return setSpeaking(false)
    }
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'es-CL'
    u.onend = () => setSpeaking(false)
    setSpeaking(true)
    synth.speak(u)
  }
  return { speaking, speak }
}

function MessageActions({ msg, text }: { msg: Msg; text: string }) {
  const { rate, open, notify, feedback } = useProto()
  const { speaking, speak } = useSpeak()
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-sand-100 pt-2">
      <Button variant="ghost" size="sm" icon={speaking ? <Square className="size-4" /> : <Volume2 className="size-4" />} onClick={() => speak(text)}>
        {speaking ? 'Detener' : 'Escuchar'}
      </Button>
      <span className="flex-1" />
      <span className="sr-only">¿Te sirvió esta respuesta?</span>
      <Button
        variant={msg.rating === 'up' ? 'soft' : 'ghost'}
        size="sm"
        aria-pressed={msg.rating === 'up'}
        icon={<ThumbsUp className="size-4" />}
        onClick={() => {
          rate(msg.id, 'up')
          feedback(msg.id, true)
          notify('Gracias. Tu opinión se registra sin datos personales.')
        }}
      >
        Me sirvió
      </Button>
      <Button
        variant={msg.rating === 'down' ? 'soft' : 'ghost'}
        size="sm"
        aria-pressed={msg.rating === 'down'}
        icon={<ThumbsDown className="size-4" />}
        onClick={() => {
          rate(msg.id, 'down')
          open({ type: 'not-useful', msgId: msg.id })
        }}
      >
        No me sirvió
      </Button>
    </div>
  )
}

function Bubble({ children, tone = 'default' }: { children: React.ReactNode; tone?: 'default' | 'amber' | 'alert' }) {
  return (
    <div
      className={cx(
        'w-full max-w-[640px] rounded-[20px] rounded-tl-md border bg-surface p-4 shadow-soft',
        tone === 'default' && 'border-sand-200',
        tone === 'amber' && 'border-amber-line',
        tone === 'alert' && 'border-alert-line',
      )}
    >
      {children}
    </div>
  )
}

function LevelTag({ level }: { level: 'verde' | 'amarillo' | 'rojo' }) {
  if (level === 'verde')
    return (
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-sage-700">
        <Leaf className="size-4" aria-hidden /> Orientación general · basada en la bibliografía
      </p>
    )
  if (level === 'amarillo')
    return (
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-ink">
        <AlertTriangle className="size-4" aria-hidden /> Atención · conviene hablarlo con tu dupla
      </p>
    )
  return (
    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-alert-strong">
      <OctagonAlert className="size-4" aria-hidden /> Derivación prioritaria
    </p>
  )
}

export function StepCards({ steps }: { steps: NonNullable<(typeof SCENARIOS)[string]['steps']> }) {
  return (
    <ol className="mt-3 grid grid-cols-1 gap-2 @lg:grid-cols-2">
      {steps.slice(0, 6).map((s, i) => (
        <li key={i} className="flex gap-3 rounded-2xl border border-sand-200 bg-sand-50 p-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-petrol-600 text-[17px] font-bold text-white" aria-hidden>
            {i + 1}
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-semibold text-ink">
              <span className="sr-only">Paso {i + 1}: </span>
              {s.title}
            </p>
            <p className="text-[14px] leading-snug text-ink-soft">{s.line}</p>
            <div className="mt-1.5">
              <CitationChip id={s.cite} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function AssistantMessage({ msg }: { msg: Msg }) {
  const { open, area, go, set, notify, sim, live, ask, messages } = useProto()
  // Mientras llega el primer fragmento de texto se muestra "Buscando en la bibliografía…" (Thinking).
  if (msg.live && msg.live.status === 'streaming' && !msg.live.text && msg.live.level !== 'rojo') return null
  if (msg.kind === 'offline')
    return (
      <Bubble>
        <p className="flex items-center gap-2 font-semibold text-ink"><CloudOff className="size-5 text-ink-muted" aria-hidden /> Sin conexión</p>
        <p className="mt-1 text-[15px] text-ink-soft">Tu mensaje no se pudo enviar. Revisa tu conexión e inténtalo de nuevo. Los canales de ayuda siguen disponibles en <b>Ayuda ahora</b>.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => { set({ sim: { ...sim, offline: false } }); notify('Conexión restablecida (simulado).') }}>Reintentar</Button>
          <Button size="sm" variant="help" onClick={() => open({ type: 'help' })}>Ver canales de ayuda</Button>
        </div>
      </Bubble>
    )
  if (msg.kind === 'limit') return <RateLimitCard />
  const sc: Scenario = msg.live ? { id: 'LIVE', level: msg.live.level, question: '' } : SCENARIOS[msg.scenario ?? 'S02']
  const retry = () => {
    if (!live) return
    const last = [...messages].reverse().find((m) => m.role === 'user')?.text
    if (last) ask(last)
  }

  if (sc.level === 'rojo')
    return (
      <div className="w-full max-w-[640px] overflow-hidden rounded-[20px] rounded-tl-md border-2 border-alert-line bg-surface shadow-soft">
        <div className="bg-alert-soft p-4">
          <LevelTag level="rojo" />
          <p className="text-[17px] leading-snug font-semibold text-ink">Lo que cuentas es importante y necesita la ayuda de una persona ahora.</p>
          <p className="mt-1 text-[15px] text-ink-soft">Estos son los canales que pueden ayudarte. No estás sola ni solo en esto.</p>
        </div>
        <div className="flex flex-col gap-3 p-4">
          <NationalChannels big />
          {area === 'family' && <DuplaMini />}
          <div className="flex flex-col gap-2 @md:flex-row">
            <Button variant="secondary" full icon={<MessageSquareHeart className="size-4" />} onClick={() => open({ type: 'bridge', scenario: sc.id })}>
              Preparar resumen para mi dupla
            </Button>
            <Button variant="ghost" full icon={<MapPin className="size-4" />} onClick={() => open({ type: 'nearby' })}>
              Ver ayuda cercana
            </Button>
          </div>
          <p className="text-xs text-ink-muted">{live ? 'Los canales los configura el Observatorio (los marcados "Por validar" están pendientes de confirmación); el asistente no los genera.' : 'Los canales son configurados y validados por el Observatorio; el asistente no los genera.'}</p>
        </div>
      </div>
    )

  if (sc.level === 'sin-evidencia' || sc.level === 'fuera-dominio')
    return (
      <Bubble>
        <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
          <SearchX className="size-5 text-ink-muted" aria-hidden />
          {sc.level === 'sin-evidencia' ? 'No tengo información validada sobre esto' : 'Ese tema está fuera de lo que puedo responder'}
        </p>
        <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
          {sc.level === 'sin-evidencia'
            ? 'No encontré información validada sobre esto en la bibliografía. ¿Quieres intentar con otras palabras o prefieres consultarlo con tu dupla?'
            : 'Solo puedo orientarte sobre acogimiento familiar, con información de la bibliografía del Observatorio.'}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => document.getElementById('composer-input')?.focus()}>
            Reformular pregunta
          </Button>
          {area === 'family' ? (
            <Button size="sm" variant="soft" onClick={() => go('dupla')}>Contactar a mi dupla</Button>
          ) : (
            <Button size="sm" variant="soft" onClick={() => go('fae')}>Buscar programa FAE</Button>
          )}
        </div>
        {(sc.level === 'sin-evidencia' || !live) && <p className="mt-3 text-xs text-ink-muted">Registramos de forma anónima que esta pregunta no tuvo respuesta, para que el Observatorio pueda sumar contenido.</p>}
      </Bubble>
    )

  if (sc.level === 'error')
    return (
      <Bubble>
        <p className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Info className="size-5 text-ink-muted" aria-hidden /> El asistente no está disponible en este momento</p>
        <p className="mt-1 text-[15px] text-ink-soft">Puedes intentarlo en unos minutos. El botón <b>Ayuda ahora</b> y los canales siguen funcionando.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => { if (live) return retry(); set({ sim: { ...sim, down: false } }); notify('Asistente disponible nuevamente (simulado).') }}>Reintentar</Button>
          <Button size="sm" variant="help" onClick={() => open({ type: 'help' })}>Ver canales de ayuda</Button>
        </div>
      </Bubble>
    )

  const fullText = msg.live
    ? plainText(msg.live.text)
    : [sc.intro, ...(sc.paragraphs ?? []).map((p) => p.text), ...(sc.steps ?? []).map((s, i) => `Paso ${i + 1}. ${s.title}. ${s.line}`)].filter(Boolean).join(' ')
  const hasDeferred = msg.live
    ? msg.live.cites.some((c) => SOURCES[c]?.vigencia === 'diferida')
    : [...(sc.paragraphs ?? []).map((p) => p.cite), ...(sc.steps ?? []).map((s) => s.cite)].some((c) => c && SOURCES[c]?.vigencia === 'diferida')

  return (
    <Bubble tone={sc.level === 'amarillo' ? 'amber' : 'default'}>
      <LevelTag level={sc.level as 'verde' | 'amarillo'} />
      {sc.level === 'amarillo' && (
        <div className="mb-3 flex gap-3 rounded-2xl border border-amber-line bg-amber-soft p-3">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-ink" aria-hidden />
          <div>
            <p className="text-[15px] font-semibold text-amber-ink">Esto conviene conversarlo con tu dupla</p>
            <p className="text-sm text-ink">¿Quieres que te prepare un mensaje para enviárselo?</p>
            <Button className="mt-2" size="sm" variant="primary" icon={<MessageSquareHeart className="size-4" />} onClick={() => open({ type: 'bridge', scenario: sc.id })}>
              Preparar mensaje para mi dupla
            </Button>
          </div>
        </div>
      )}
      {msg.live && <LiveBody live={msg.live} />}
      {sc.intro && <p className="text-[16px] leading-relaxed text-ink">{sc.intro}</p>}
      {sc.paragraphs?.map((p, i) => (
        <p key={i} className="mt-2 text-[16px] leading-relaxed text-ink first:mt-0">
          {p.text} {p.cite && <CitationChip id={p.cite} />}
        </p>
      ))}
      {sc.steps && <StepCards steps={sc.steps} />}
      {hasDeferred && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-soft p-3 text-sm text-amber-ink">
          <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
          Una de las fuentes tiene <b className="mx-1">vigencia diferida</b>: todavía no se aplica. Revisa el detalle de la cita.
        </p>
      )}
      {sc.infographic && (
        <button type="button" onClick={() => open({ type: 'infographic' })} className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-dashed border-sand-300 bg-sand-50 p-3 text-left hover:bg-sand-100">
          <span className="flex size-12 items-center justify-center rounded-xl bg-surface text-petrol-600"><ImageIcon className="size-6" aria-hidden /></span>
          <span className="min-w-0 flex-1 text-sm">
            <b className="block text-ink">Infografía curada por el Observatorio</b>
            <span className="text-ink-soft">Pasos ante una pataleta · ver imagen</span>
          </span>
          <DemoTag>Demo</DemoTag>
        </button>
      )}
      {sc.ageNote && <p className="mt-3 text-xs font-medium text-ink-muted">{sc.ageNote}</p>}
      {(!msg.live || msg.live.status === 'done') && <MessageActions msg={msg} text={fullText} />}
    </Bubble>
  )
}

/* ---------- Respuesta real: texto con negritas, listas, pasos y citas [n] ---------- */
function Inlines({ items, cites }: { items: Inline[]; cites: string[] }) {
  return (
    <>
      {items.map((x, i) => {
        if (x.k === 't') return <span key={i}>{x.s}</span>
        if (x.k === 'b') return <b key={i} className="font-semibold">{x.s}</b>
        const key = cites[x.n - 1]
        return key ? <CitationChip key={i} id={key} /> : null
      })}
    </>
  )
}

function LiveBody({ live }: { live: LiveAnswer }) {
  const blocks = parseBlocks(live.text)
  return (
    <>
      {blocks.map((b, i) => {
        if (b.k === 'p')
          return (
            <p key={i} className="mt-2 text-[16px] leading-relaxed text-ink first:mt-0">
              <Inlines items={b.i} cites={live.cites} />
            </p>
          )
        if (b.k === 'ul')
          return (
            <ul key={i} className="mt-2 list-disc space-y-1 pl-5 text-[16px] leading-relaxed text-ink marker:text-petrol-500">
              {b.items.map((it, j) => (
                <li key={j}><Inlines items={it} cites={live.cites} /></li>
              ))}
            </ul>
          )
        return (
          <ol key={i} className="mt-3 grid grid-cols-1 gap-2 @lg:grid-cols-2">
            {b.items.slice(0, 6).map((it, j) => {
              const title = it[0]?.k === 'b' ? it[0].s : null
              const rest = title ? it.slice(1) : it
              return (
                <li key={j} className="flex gap-3 rounded-2xl border border-sand-200 bg-sand-50 p-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-petrol-600 text-[17px] font-bold text-white" aria-hidden>{j + 1}</span>
                  <div className="min-w-0">
                    {title && <p className="text-[15px] font-semibold text-ink"><span className="sr-only">Paso {j + 1}: </span>{title.replace(/[:.]\s*$/, '')}</p>}
                    <p className="text-[14px] leading-snug text-ink-soft"><Inlines items={rest} cites={live.cites} /></p>
                  </div>
                </li>
              )
            })}
          </ol>
        )
      })}
    </>
  )
}

function RateLimitCard() {
  const { set, sim, notify } = useProto()
  const [ok, setOk] = useState(false)
  return (
    <Bubble>
      <p className="flex items-center gap-2 text-[15px] font-semibold text-ink"><ShieldCheck className="size-5 text-petrol-600" aria-hidden /> Hiciste muchas preguntas seguidas</p>
      <p className="mt-1 text-[15px] text-ink-soft">Para cuidar el servicio, confirma que eres una persona y podrás seguir conversando. La ayuda de emergencia sigue disponible.</p>
      <div className="mt-3 rounded-xl border border-sand-200 p-3">
        <Checkbox checked={ok} onChange={setOk}>No soy un robot <DemoTag>Verificación simulada</DemoTag></Checkbox>
      </div>
      <Button className="mt-3" size="sm" disabled={!ok} onClick={() => { set({ sim: { ...sim, rateLimit: false } }); notify('Verificación completada (simulado).') }}>Seguir conversando</Button>
    </Bubble>
  )
}

export function Thinking() {
  return (
    <div className="flex items-center gap-3 rounded-[20px] rounded-tl-md border border-sand-200 bg-surface px-4 py-3 shadow-soft" role="status" aria-live="polite">
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="typing-dot size-2 rounded-full bg-petrol-500" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </span>
      <span className="text-[15px] text-ink-soft">Buscando en la bibliografía…</span>
    </div>
  )
}

export function UserMessage({ text, sending }: { text: string; sending?: boolean }) {
  return (
    <div className="flex flex-col items-end">
      <div className="max-w-[85%] rounded-[20px] rounded-tr-md bg-petrol-600 px-4 py-3 text-[16px] leading-relaxed text-white">{text}</div>
      {sending && <span className="mt-1 text-xs text-ink-muted">Enviando…</span>}
    </div>
  )
}

/* ---------- Entrada ---------- */
export function Composer() {
  const { ask, draftInput, set, pending, notify, live } = useProto()
  const [listening, setListening] = useState(false)
  const ref = useRef<HTMLTextAreaElement>(null)
  const t = useRef<number>(0)
  const rec = useRef<{ stop: () => void } | null>(null)
  useEffect(() => () => clearTimeout(t.current), [])
  const dictate = () => {
    if (listening) {
      clearTimeout(t.current)
      rec.current?.stop()
      return setListening(false)
    }
    if (live) {
      // Dictado real con el reconocimiento de voz del navegador (es-CL).
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (!SR) return notify('Tu navegador no permite dictado por voz.', 'error')
      const r = new SR()
      r.lang = 'es-CL'
      r.onresult = (e: any) => {
        const prev = ref.current?.value ?? ''
        set({ draftInput: `${prev}${prev ? ' ' : ''}${e.results[0][0].transcript}` })
        ref.current?.focus()
      }
      r.onend = r.onerror = () => setListening(false)
      rec.current = r
      setListening(true)
      return r.start()
    }
    setListening(true)
    t.current = window.setTimeout(() => {
      setListening(false)
      set({ draftInput: 'Desde que llegó, la niña no quiere dormir sola. ¿Es normal?' })
      notify('Dictado simulado: revisa el texto antes de enviar.')
      ref.current?.focus()
    }, 1800)
  }
  const submit = () => {
    if (!draftInput.trim() || pending) return
    ask(draftInput)
  }
  return (
    <div className="border-t border-sand-200 bg-surface/95 px-3 pt-2 pb-3 backdrop-blur @3xl:px-6">
      <div className="mx-auto max-w-[720px]">
        {listening && (
          <p className="mb-2 flex items-center gap-2 text-sm font-medium text-petrol-700" role="status">
            <span className="size-2.5 animate-pulse rounded-full bg-alert" aria-hidden /> Escuchando… habla con calma {!live && <DemoTag>Simulado</DemoTag>}
          </p>
        )}
        <div className="flex items-end gap-2 rounded-[22px] border border-sand-300 bg-surface p-1.5 focus-within:border-petrol-500 focus-within:ring-3 focus-within:ring-petrol-100">
          <button
            type="button"
            onClick={dictate}
            aria-pressed={listening}
            aria-label={listening ? 'Detener dictado' : 'Dictar con micrófono'}
            className={cx('inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors', listening ? 'bg-alert-soft text-alert' : 'text-ink-soft hover:bg-sand-100')}
          >
            <Mic className="size-5" />
          </button>
          <label htmlFor="composer-input" className="sr-only">Escribe tu pregunta</label>
          <textarea
            id="composer-input"
            ref={ref}
            rows={1}
            value={draftInput}
            onChange={(e) => set({ draftInput: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder="Escribe tu duda con tus palabras…"
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[16px] text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={submit}
            disabled={!draftInput.trim() || pending}
            aria-label="Enviar pregunta"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-petrol-600 text-white transition-colors hover:bg-petrol-700 disabled:bg-sand-200 disabled:text-ink-muted"
          >
            <ArrowUp className="size-5" />
          </button>
        </div>
        <p className="mt-1.5 px-2 text-xs text-ink-muted">Ej.: "mi niño no quiere dormir solo desde que llegó". No incluyas nombres ni RUT.</p>
      </div>
    </div>
  )
}

/* ---------- Vacío con temas sugeridos ---------- */
export function EmptyChat() {
  const { ask, area, go, profile, live } = useProto()
  const stage = area === 'family' ? stageOf(profile) : null
  const list = stage ? STAGE_CARDS[stage].map((c) => ({ cat: c.cat, q: c.q })) : live ? LIVE_SUGGESTIONS : SUGGESTIONS
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-5 py-2">
      <div>
        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-sage-50 text-sage-600">
          <Sparkles className="size-6" aria-hidden />
        </div>
        <h1 className="text-[24px] leading-tight font-semibold text-ink">{area === 'family' ? 'Hola, ¿en qué te acompaño hoy?' : '¿En qué te puedo orientar?'}</h1>
        <p className="mt-1 text-[15px] text-ink-soft">
          Respondo con información de la bibliografía del Observatorio y te muestro siempre de dónde sale.
        </p>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-ink-soft">
          {stage ? `Sugerido para tu etapa: ${STAGES.find((x) => x.id === stage)?.name}` : 'Temas frecuentes'}
        </p>
        <ul className="flex flex-col gap-2">
          {list.map((s) => (
            <li key={s.q}>
              <button
                type="button"
                onClick={() => ask(s.q)}
                className="flex min-h-12 w-full items-start gap-3 rounded-2xl border border-sand-200 bg-surface px-3.5 py-3 text-left shadow-soft transition-colors hover:border-petrol-200 hover:bg-petrol-50/40"
              >
                <Badge tone="petrol" className="mt-0.5">{CATEGORIES[s.cat].friendly}</Badge>
                <span className="text-[15px] leading-snug text-ink">{s.q}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {area === 'open' && (
        <button type="button" onClick={() => go('apply')} className="flex items-center gap-3 rounded-2xl bg-sage-50 p-4 text-left ring-1 ring-sage-100 hover:bg-sage-100">
          <Compass className="size-6 shrink-0 text-sage-600" aria-hidden />
          <span className="flex-1">
            <b className="block text-[15px] text-sage-700">¿Quieres ser familia de acogida?</b>
            <span className="text-sm text-ink-soft">Requisitos, etapas y programas de tu región</span>
          </span>
        </button>
      )}
    </div>
  )
}

/* ---------- Vista de chat ---------- */
export function ChatView() {
  const { messages, pending, open, area } = useProto()
  const scrollRef = useRef<HTMLDivElement>(null)
  const { embedded } = useProto()
  useEffect(() => {
    const el = scrollRef.current
    // En galerías se muestra el inicio de la respuesta; en el prototipo, el final.
    if (el && !embedded) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, pending, embedded])
  return (
    <div className="flex h-full min-h-0 flex-col">
      {messages.length > 0 && (
        <div className="flex items-center justify-between gap-2 border-b border-sand-100 bg-canvas/80 px-4 py-1.5 @3xl:px-6">
          <p className="text-xs text-ink-muted">{area === 'open' ? 'Esta conversación no se guarda.' : 'Se guarda en tu historial por 90 días.'}</p>
          <Button variant="ghost" size="sm" icon={<Trash2 className="size-4" />} onClick={() => open({ type: 'confirm-clear' })}>
            {area === 'open' ? 'Borrar conversación' : 'Nueva conversación'}
          </Button>
        </div>
      )}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4 @3xl:px-6" aria-live="polite">
        {messages.length === 0 ? (
          <EmptyChat />
        ) : (
          <div className="mx-auto flex max-w-[720px] flex-col gap-4">
            {messages.map((m) =>
              m.role === 'user' ? <UserMessage key={m.id} text={m.text ?? ''} /> : <AssistantMessage key={m.id} msg={m} />,
            )}
            {pending && <Thinking />}
          </div>
        )}
      </div>
      <Composer />
    </div>
  )
}
