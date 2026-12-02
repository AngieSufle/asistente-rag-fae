import { useState } from 'react'
import { ArrowRight, BookOpen, ChevronDown, Compass, KeyRound, LifeBuoy, MapPin, MessageCircle, Quote, ShieldCheck, ImageIcon, ExternalLink, Lock, Eye, CloudOff } from 'lucide-react'
import { Badge, Button, Card, DemoTag, EmptyState, Field, Select, Banner } from '../ds/ui'
import { CATEGORIES, FAE_PROGRAMS_DEMO, REGIONS, SCENARIOS, TESTIMONIALS_DEMO } from '../data/content'
import { useProto } from './store'
import { StepCards, NationalChannels } from './chat'
import { LimitsContent } from './overlays'
import { BrandMark } from '../ds/brand'

export function OpenScreens() {
  const { screen } = useProto()
  switch (screen) {
    case 'welcome':
      return <Welcome />
    case 'apply':
      return <Apply />
    case 'fae':
      return <FaeByRegion />
    case 'testimonials':
      return <Resources />
    case 'about':
      return <About />
    case 'state-offline-full':
      return <OfflineFull />
    default:
      return <Welcome />
  }
}

export function Page({ children, narrow }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto w-full px-4 py-5 @3xl:px-8 @3xl:py-8 ${narrow ? 'max-w-[560px]' : 'max-w-[880px]'}`}>{children}</div>
}

export function PageTitle({ title, sub, kicker }: { title: string; sub?: string; kicker?: string }) {
  return (
    <div className="mb-5">
      {kicker && <p className="mb-1 text-xs font-semibold tracking-wide text-petrol-600 uppercase">{kicker}</p>}
      <h1 className="text-[26px] leading-tight font-semibold text-ink @3xl:text-[30px]">{title}</h1>
      {sub && <p className="mt-1.5 text-[16px] leading-relaxed text-ink-soft">{sub}</p>}
    </div>
  )
}

/* A1 — Bienvenida */
function Welcome() {
  const { open, go, limitsAccepted } = useProto()
  const start = () => (limitsAccepted ? go('chat') : open({ type: 'limits' }))
  return (
    <div className="mx-auto grid w-full max-w-[1120px] gap-8 px-4 py-6 @3xl:px-8 @5xl:grid-cols-[1.1fr_1fr] @5xl:items-center @5xl:py-14">
      <div>
        <div className="mb-5 flex items-center gap-2">
          <BrandMark size={44} />
          <Badge tone="sage">Disponible las 24 horas</Badge>
        </div>
        <h1 className="text-[30px] leading-[1.15] font-semibold tracking-tight text-ink @3xl:text-[42px]">
          Orientación confiable para familias de acogida, a cualquier hora.
        </h1>
        <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
          Pregunta con tus palabras. Te respondo con información validada por el Observatorio de Familias de Acogida de la Universidad San Sebastián, y te ayudo a llegar a una persona cuando lo necesites.
        </p>
        <div className="mt-6 flex flex-col gap-3 @md:flex-row">
          <Button size="lg" onClick={start} iconRight={<ArrowRight className="size-5" />}>Comenzar a conversar</Button>
          <Button size="lg" variant="secondary" icon={<Compass className="size-5" />} onClick={() => go('apply')}>Quiero ser familia de acogida</Button>
        </div>
        <button type="button" onClick={() => go('login', 'family')} className="mt-4 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-petrol-700 underline-offset-4 hover:underline">
          <KeyRound className="size-4" /> Tengo cuenta o invitación de mi dupla
        </button>
        <p className="mt-2 text-sm text-ink-muted">No necesitas registrarte para preguntar.</p>
      </div>
      <ul className="grid gap-3">
        {[
          { icon: <BookOpen className="size-5" />, t: 'Cada respuesta muestra su fuente', d: 'Puedes revisar de qué documento sale cada idea.', tone: 'bg-petrol-50 text-petrol-600' },
          { icon: <LifeBuoy className="size-5" />, t: 'La ayuda humana está a un toque', d: 'Si la situación es grave, te muestro primero los canales de ayuda.', tone: 'bg-alert-soft text-alert' },
          { icon: <Lock className="size-5" />, t: 'Tu privacidad primero', d: 'Sin cuenta, tu conversación no se guarda. Nunca pedimos datos del niño.', tone: 'bg-sage-50 text-sage-600' },
        ].map((x) => (
          <li key={x.t}>
            <Card className="flex gap-4 p-4">
              <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${x.tone}`} aria-hidden>{x.icon}</span>
              <div>
                <p className="text-[16px] font-semibold text-ink">{x.t}</p>
                <p className="text-[15px] text-ink-soft">{x.d}</p>
              </div>
            </Card>
          </li>
        ))}
        <li className="px-1 text-xs text-ink-muted">Identidad visual provisional · Proyecto académico USS, a validar con el Observatorio.</li>
      </ul>
    </div>
  )
}

/* A14 — Ruta "Quiero ser familia de acogida" */
const FAQ = [
  { q: '¿Cuál es la edad mínima para ser familia de acogida?', cat: 'CAT-04' as const },
  { q: '¿Puedo ser familia de acogida si vivo sola?', cat: 'CAT-04' as const },
  { q: SCENARIOS.V12.question, cat: 'CAT-01' as const },
  { q: SCENARIOS.V17.question, cat: 'CAT-03' as const },
  { q: SCENARIOS.V13.question, cat: 'CAT-01' as const },
  { q: '¿Me pagan algo por ser familia de acogida?', cat: 'CAT-01' as const },
]
function Apply() {
  const { go, ask } = useProto()
  const askAndGo = (q: string) => {
    go('chat')
    ask(q)
  }
  return (
    <Page>
      <PageTitle kicker="Ruta para postulantes" title="Quiero ser familia de acogida" sub="Conoce el proceso paso a paso, sin registrarte. Acoger es cuidar de forma transitoria a un niño, niña o adolescente mientras se define su situación." />
      <section aria-labelledby="etapas" className="mb-8">
        <h2 id="etapas" className="text-[19px] font-semibold text-ink">Etapas de postulación</h2>
        <StepCards steps={SCENARIOS.V09.steps!} />
      </section>
      <section aria-labelledby="faq" className="mb-8">
        <h2 id="faq" className="mb-3 text-[19px] font-semibold text-ink">Dudas frecuentes</h2>
        <ul className="flex flex-col gap-2">
          {FAQ.map((f) => (
            <li key={f.q}>
              <details className="group rounded-2xl border border-sand-200 bg-surface">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 text-[15px] font-semibold text-ink">
                  <span className="flex-1">{f.q}</span>
                  <ChevronDown className="size-5 text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <div className="flex flex-col gap-3 border-t border-sand-100 px-4 py-3">
                  <p className="text-[15px] text-ink-soft">La respuesta se genera desde la bibliografía validada, con sus fuentes.</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="petrol">{CATEGORIES[f.cat].friendly}</Badge>
                    <Button size="sm" variant="soft" icon={<MessageCircle className="size-4" />} onClick={() => askAndGo(f.q)}>Ver respuesta con fuentes</Button>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>
      <div className="grid gap-3 @2xl:grid-cols-2">
        <Card className="p-5">
          <MapPin className="size-6 text-petrol-600" aria-hidden />
          <p className="mt-2 text-[17px] font-semibold text-ink">Programas FAE de tu región</p>
          <p className="text-[15px] text-ink-soft">Encuentra dónde postular.</p>
          <Button className="mt-3" onClick={() => go('fae')} iconRight={<ArrowRight className="size-4" />}>Buscar por región</Button>
        </Card>
        <Card className="p-5">
          <Quote className="size-6 text-sage-600" aria-hidden />
          <p className="mt-2 text-[17px] font-semibold text-ink">Experiencias de familias</p>
          <p className="text-[15px] text-ink-soft">Testimonios autorizados e infografías.</p>
          <Button className="mt-3" variant="secondary" onClick={() => go('testimonials')}>Ver recursos</Button>
        </Card>
      </div>
    </Page>
  )
}

/* A15 — Programas FAE por región */
function FaeByRegion() {
  const { notify } = useProto()
  const [region, setRegion] = useState('')
  const list = region ? FAE_PROGRAMS_DEMO[region] ?? [] : []
  return (
    <Page narrow>
      <PageTitle kicker="Quiero ser familia de acogida" title="Programas FAE por región" sub="Elige tu región para ver los programas registrados y su contacto público." />
      <Field label="Región">{(id) => <Select id={id} value={region} onChange={setRegion} options={REGIONS} placeholder="Selecciona tu región" />}</Field>
      <p className="mt-2 text-sm text-ink-muted">La búsqueda es por región, no usamos tu ubicación.</p>
      <div className="mt-5">
        {!region ? null : list.length ? (
          <ul className="flex flex-col gap-3">
            {list.map((p) => (
              <li key={p.name}>
                <Card className="p-4">
                  <p className="text-[16px] font-semibold text-ink">{p.name}</p>
                  <p className="text-sm text-ink-soft">Región {region}</p>
                  <p className="mt-2 text-[15px] text-ink">{p.contact} · {p.email}</p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => notify('Llamada simulada.')}>Llamar</Button>
                    <Button size="sm" variant="ghost" onClick={() => notify('Correo simulado.')}>Escribir correo</Button>
                  </div>
                </Card>
              </li>
            ))}
            <DemoTag>Programas demostrativos</DemoTag>
          </ul>
        ) : (
          <Card>
            <EmptyState icon={<MapPin className="size-6" />} title="Aún no hay programas registrados en esta región" action={<Button variant="secondary" icon={<ExternalLink className="size-4" />} onClick={() => notify('Se abriría el sitio del Servicio de Protección Especializada (simulado).')}>Servicio de Protección Especializada</Button>}>
              Puedes consultar en el Servicio de Protección Especializada.
            </EmptyState>
          </Card>
        )}
      </div>
    </Page>
  )
}

/* A16 — Infografías y testimonios */
function Resources() {
  const { open } = useProto()
  return (
    <Page>
      <PageTitle kicker="Recursos" title="Infografías y testimonios" sub="Material curado por el Observatorio. Los testimonios se publican con autorización y sin datos que identifiquen a ningún niño." />
      <h2 className="mb-3 text-[19px] font-semibold text-ink">Infografías</h2>
      <div className="mb-8 grid grid-cols-1 gap-3 @lg:grid-cols-2 @4xl:grid-cols-3">
        {[
          { t: 'Pasos ante una pataleta', c: 'CAT-04' as const },
          { t: 'Cómo preparar una despedida', c: 'CAT-03' as const },
          { t: 'Señales de agotamiento', c: 'CAT-02' as const },
        ].map((x) => (
          <button key={x.t} type="button" onClick={() => open({ type: 'infographic' })} className="overflow-hidden rounded-[var(--radius-card)] border border-sand-200 bg-surface text-left shadow-soft hover:border-petrol-200">
            <div className="flex aspect-[16/9] items-center justify-center bg-sage-50 text-sage-600"><ImageIcon className="size-10" aria-hidden /></div>
            <div className="p-4">
              <Badge tone="petrol">{CATEGORIES[x.c].friendly}</Badge>
              <p className="mt-2 text-[16px] font-semibold text-ink">{x.t}</p>
              <p className="text-xs text-ink-muted">Marcador: infografía por cargar</p>
            </div>
          </button>
        ))}
      </div>
      <h2 className="mb-3 text-[19px] font-semibold text-ink">Testimonios</h2>
      <div className="grid gap-3 @2xl:grid-cols-2">
        {TESTIMONIALS_DEMO.map((t) => (
          <Card key={t.who} as="article" className="p-5">
            <Quote className="size-6 text-sage-500" aria-hidden />
            <p className="mt-2 text-[16px] leading-relaxed text-ink">{t.quote}</p>
            <p className="mt-3 text-sm font-semibold text-ink-soft">{t.who}</p>
            <Badge tone="sage" className="mt-2" icon={<ShieldCheck className="size-3" />}>Autorizado</Badge>
          </Card>
        ))}
      </div>
    </Page>
  )
}

/* Acerca del asistente (aviso accesible desde el menú, HU-11) */
function About() {
  return (
    <Page narrow>
      <PageTitle kicker="Acerca del asistente" title="Qué puedo y qué no puedo hacer" />
      <Card className="p-5"><LimitsContent /></Card>
      <h2 className="mt-8 mb-3 text-[19px] font-semibold text-ink">Cómo funciona</h2>
      <ol className="flex flex-col gap-3 text-[15px] text-ink">
        <li className="flex gap-3"><Eye className="mt-0.5 size-5 shrink-0 text-petrol-600" aria-hidden /> Primero reviso si tu mensaje describe una situación de riesgo. Si es así, te muestro canales de ayuda humana.</li>
        <li className="flex gap-3"><BookOpen className="mt-0.5 size-5 shrink-0 text-petrol-600" aria-hidden /> Si no, busco en la bibliografía validada por el Observatorio y te respondo citando las fuentes.</li>
        <li className="flex gap-3"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-petrol-600" aria-hidden /> Si no encuentro información validada, te lo digo en vez de inventar.</li>
      </ol>
      <h2 className="mt-8 mb-3 text-[19px] font-semibold text-ink">Tu privacidad</h2>
      <p className="text-[15px] leading-relaxed text-ink-soft">Sin cuenta, tu conversación se borra al cerrar la pestaña. Con cuenta, se guarda 90 días y puedes borrarla cuando quieras. Ninguna persona del programa ni del Observatorio puede leer tus conversaciones.</p>
    </Page>
  )
}

/* A17 — Sin conexión (pantalla completa) */
function OfflineFull() {
  return (
    <Page narrow>
      <Banner tone="warning" icon={<CloudOff className="size-5" />}>Sin conexión. El asistente volverá a funcionar cuando recuperes internet.</Banner>
      <h2 className="mt-5 mb-3 text-[17px] font-semibold text-ink">Canales de ayuda (guardados en tu dispositivo)</h2>
      <NationalChannels big />
    </Page>
  )
}
