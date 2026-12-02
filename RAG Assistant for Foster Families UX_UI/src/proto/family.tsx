import { useState } from 'react'
import {
  ArrowRight, CalendarRange, Check, ChevronRight, Clock, Download, Eye, EyeOff, History, Info, KeyRound, Link2Off, LogOut, Mail, MessageCircle,
  MessageSquareHeart, Phone, ShieldCheck, Trash2, Type, UserRound, Users, Heart, Sparkles, MailCheck, TimerOff, Settings,
} from 'lucide-react'
import { Alert, Badge, Banner, Button, Card, Checkbox, DemoTag, EmptyState, Field, Radio, Select, cx, inputCls } from '../ds/ui'
import { CATEGORIES, DUPLA_DEMO, HISTORY_DEMO, STAGES, STAGE_CARDS } from '../data/content'
import { useProto, type Profile } from './store'
import { Page, PageTitle } from './open'
import { GlossaryTerm, NationalChannels } from './chat'

import { MONTHS, YEARS, monthsSince, stageOf } from './stage'

export function FamilyScreens() {
  const { screen } = useProto()
  const map: Record<string, () => React.JSX.Element> = {
    activate: Activate, 'invite-expired': () => <InviteProblem kind="expired" />, 'invite-used': () => <InviteProblem kind="used" />,
    verify: Verify, consent: Consent, login: Login, recover: Recover, 'session-expired': SessionExpired, profile: ProfileSetup,
    home: FamilyHome, timeline: Timeline, dupla: MyDupla, history: HistoryScreen, settings: SettingsScreen, more: More, about: AboutFamily,
  }
  const C = map[screen] ?? FamilyHome
  return <C />
}

function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[480px] px-4 py-6 @3xl:py-12">
      <Card className="p-5 @md:p-7">{children}</Card>
    </div>
  )
}

function Password({ id, d, value, onChange, error }: { id: string; d?: string; value: string; onChange: (v: string) => void; error?: boolean }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input id={id} aria-describedby={d} aria-invalid={error || undefined} type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls(error) + ' pr-12'} autoComplete="new-password" />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute top-1/2 right-1 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-sand-100">
        {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  )
}

/* B1 — Activar cuenta */
function Activate() {
  const { go } = useProto()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [tried, setTried] = useState(false)
  const emailErr = tried && !/^\S+@\S+\.\S+$/.test(email) ? 'Escribe un correo válido, por ejemplo nombre@correo.cl' : undefined
  const pwErr = tried && pw.length < 8 ? 'La contraseña debe tener al menos 8 caracteres.' : undefined
  return (
    <AuthCard>
      <Badge tone="sage" icon={<Check className="size-3" />}>Invitación válida</Badge>
      <h1 className="mt-3 text-[24px] leading-tight font-semibold text-ink">Activa tu cuenta</h1>
      <p className="mt-1 text-[15px] text-ink-soft">Tu <GlossaryTerm term="dupla">dupla</GlossaryTerm> de <b>{DUPLA_DEMO.program}</b> te invitó al modo familia.</p>
      {tried && (emailErr || pwErr) && <div className="mt-4"><Banner tone="error">Revisa los campos marcados para continuar.</Banner></div>}
      <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setTried(true); if (/^\S+@\S+\.\S+$/.test(email) && pw.length >= 8) go('consent') }} noValidate>
        <Field label="Correo electrónico" error={emailErr}>{(id, d) => <input id={id} aria-describedby={d} aria-invalid={!!emailErr || undefined} type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls(!!emailErr)} autoComplete="email" />}</Field>
        <Field label="Crea una contraseña" hint="Mínimo 8 caracteres." error={pwErr}>{(id, d) => <Password id={id} d={d} value={pw} onChange={setPw} error={!!pwErr} />}</Field>
        <Button type="submit" size="lg" full>Continuar</Button>
      </form>
      <p className="mt-4 text-center text-[15px] text-ink-soft">¿Ya tienes cuenta? <button type="button" className="min-h-11 font-semibold text-petrol-700 underline underline-offset-4" onClick={() => go('login')}>Inicia sesión</button> y la asociamos a esta dupla.</p>
      <p className="mt-2 text-center text-sm text-ink-muted">Solo pedimos tu correo. Nunca datos del niño.</p>
    </AuthCard>
  )
}

function InviteProblem({ kind }: { kind: 'expired' | 'used' }) {
  const { go } = useProto()
  return (
    <AuthCard>
      <EmptyState icon={kind === 'expired' ? <TimerOff className="size-6" /> : <Link2Off className="size-6" />} title={kind === 'expired' ? 'Este enlace no es válido o ya venció' : 'Este enlace ya fue usado'}
        action={<div className="flex flex-col gap-2"><Button onClick={() => go('login')}>Iniciar sesión</Button><Button variant="ghost" onClick={() => go('chat', 'open')}>Usar el asistente sin cuenta</Button></div>}>
        {kind === 'expired' ? 'Pide uno nuevo a tu dupla. Mientras tanto, puedes usar el asistente sin cuenta.' : 'Si ya activaste tu cuenta, inicia sesión. Si no fuiste tú, pide un enlace nuevo a tu dupla.'}
      </EmptyState>
    </AuthCard>
  )
}

/* B2 — Consentimiento */
function Consent() {
  const { go } = useProto()
  const [ok, setOk] = useState(false)
  const [tried, setTried] = useState(false)
  const points = [
    { icon: <Mail className="size-5" />, t: 'Qué guardamos', d: 'Tu correo, tu perfil de etapa (si lo completas) y tus conversaciones.' },
    { icon: <Clock className="size-5" />, t: 'Por cuánto tiempo', d: 'Tus conversaciones, 90 días. Luego se borran solas.' },
    { icon: <EyeOff className="size-5" />, t: 'Quién las ve', d: 'Solo tú. Tu dupla y el Observatorio no ven tus conversaciones.' },
    { icon: <Sparkles className="size-5" />, t: 'Para qué', d: 'Para orientarte mejor y, de forma anónima y agregada, saber qué necesitan las familias.' },
    { icon: <Trash2 className="size-5" />, t: 'Tu control', d: 'Puedes descargar o borrar tus datos cuando quieras.' },
  ]
  return (
    <div className="mx-auto w-full max-w-[600px] px-4 py-6 @3xl:py-10">
      <PageTitle kicker="Paso 2 de 3" title="Antes de crear tu cuenta" sub="Lee estos puntos clave. Están escritos en palabras simples." />
      <ul className="flex flex-col gap-2">
        {points.map((p) => (
          <li key={p.t} className="flex gap-3 rounded-2xl border border-sand-200 bg-surface p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-petrol-50 text-petrol-600" aria-hidden>{p.icon}</span>
            <div><p className="text-[16px] font-semibold text-ink">{p.t}</p><p className="text-[15px] text-ink-soft">{p.d}</p></div>
          </li>
        ))}
      </ul>
      <details className="mt-3 rounded-2xl border border-sand-200 bg-surface p-4">
        <summary className="min-h-8 cursor-pointer text-[15px] font-semibold text-petrol-700">Leer el texto completo</summary>
        <div className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-ink-soft">
          <p>[Texto completo del consentimiento informado — por redactar y validar jurídicamente]. Responsable del tratamiento: Universidad San Sebastián, a través del Observatorio de Familias de Acogida (supuesto S-03).</p>
          <p>Derechos: acceso, rectificación, supresión, oposición, bloqueo y portabilidad (Ley 21.719). Canal de contacto: [por definir].</p>
          <p>Versión del texto: v0.1-demo · Se registra la versión y la fecha de aceptación.</p>
        </div>
      </details>
      <div className={cx('mt-4 rounded-2xl border p-4', tried && !ok ? 'border-alert bg-alert-soft' : 'border-sand-200 bg-surface')}>
        <Checkbox checked={ok} onChange={setOk} error={tried && !ok}>He leído y acepto el consentimiento informado.</Checkbox>
        {tried && !ok && <p className="mt-1 text-sm text-alert">Para continuar necesitas aceptar el consentimiento.</p>}
      </div>
      <div className="mt-5 flex flex-col-reverse gap-2 @md:flex-row @md:justify-between">
        <Button variant="ghost" onClick={() => go('activate')}>Volver</Button>
        <Button size="lg" onClick={() => { setTried(true); if (ok) go('verify') }}>Aceptar y continuar</Button>
      </div>
    </div>
  )
}

function Verify() {
  const { go } = useProto()
  return (
    <AuthCard>
      <div className="flex size-14 items-center justify-center rounded-full bg-sage-50 text-sage-600"><MailCheck className="size-7" aria-hidden /></div>
      <h1 className="mt-4 text-[24px] font-semibold text-ink">Revisa tu correo</h1>
      <p className="mt-1 text-[15px] text-ink-soft">Te enviamos un enlace para confirmar tu correo. Al confirmarlo, tu cuenta quedará asociada a tu dupla.</p>
      <Button className="mt-5" size="lg" full onClick={() => go('profile')}>Ya confirmé mi correo</Button>
      <DemoTag>Verificación simulada</DemoTag>
      <Button className="mt-2" variant="ghost" full>Reenviar correo</Button>
    </AuthCard>
  )
}

/* B3 — Iniciar sesión */
function Login() {
  const { go } = useProto()
  const [email, setEmail] = useState('carolina@ejemplo.cl')
  const [pw, setPw] = useState('demo1234')
  return (
    <AuthCard>
      <h1 className="text-[24px] font-semibold text-ink">Iniciar sesión</h1>
      <p className="mt-1 text-[15px] text-ink-soft">Modo familia</p>
      <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); go('home') }}>
        <Field label="Correo electrónico">{(id) => <input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls()} autoComplete="email" />}</Field>
        <Field label="Contraseña">{(id) => <Password id={id} value={pw} onChange={setPw} />}</Field>
        <Button type="submit" size="lg" full>Entrar</Button>
      </form>
      <div className="mt-3 flex flex-col items-center gap-1">
        <Button variant="ghost" onClick={() => go('recover')}>Olvidé mi contraseña</Button>
        <Button variant="ghost" onClick={() => go('chat', 'open')}>Usar sin cuenta</Button>
      </div>
      <p className="mt-3 rounded-xl bg-sand-50 p-3 text-sm text-ink-soft">¿Aún no tienes cuenta? El modo familia se activa con un enlace que te envía tu dupla.</p>
    </AuthCard>
  )
}

/* B4 — Recuperar contraseña */
function Recover() {
  const { go } = useProto()
  const [sent, setSent] = useState(false)
  const [email, setEmail] = useState('')
  return (
    <AuthCard>
      {sent ? (
        <>
          <div className="flex size-14 items-center justify-center rounded-full bg-sage-50 text-sage-600"><MailCheck className="size-7" aria-hidden /></div>
          <h1 className="mt-4 text-[24px] font-semibold text-ink">Revisa tu correo</h1>
          <p className="mt-1 text-[15px] text-ink-soft">Si el correo está registrado, recibirás un enlace de un solo uso. Vence en 60 minutos.</p>
          <Button className="mt-5" full onClick={() => go('login')}>Volver a iniciar sesión</Button>
        </>
      ) : (
        <>
          <h1 className="text-[24px] font-semibold text-ink">Recuperar contraseña</h1>
          <p className="mt-1 text-[15px] text-ink-soft">Escribe tu correo y te enviaremos un enlace.</p>
          <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
            <Field label="Correo electrónico">{(id) => <input id={id} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls()} />}</Field>
            <Button type="submit" size="lg" full>Enviar enlace</Button>
            <Button variant="ghost" onClick={() => go('login')}>Cancelar</Button>
          </form>
        </>
      )}
    </AuthCard>
  )
}

function SessionExpired() {
  const { go } = useProto()
  return (
    <AuthCard>
      <EmptyState icon={<KeyRound className="size-6" />} title="Tu sesión se cerró" action={<Button onClick={() => go('login')}>Iniciar sesión de nuevo</Button>}>
        Por seguridad cerramos la sesión tras un tiempo sin uso. Tus conversaciones siguen guardadas.
      </EmptyState>
    </AuthCard>
  )
}

/* B5 — Perfil de etapa opcional */
export function ProfileForm({ onDone, onSkip, submitLabel = 'Guardar y continuar' }: { onDone: (p: Profile) => void; onSkip?: () => void; submitLabel?: string }) {
  const { profile } = useProto()
  const [m, y] = profile?.start?.split(' ') ?? ['', '']
  const [month, setMonth] = useState(m)
  const [year, setYear] = useState(y)
  const [age, setAge] = useState(profile?.age ?? '')
  const [type, setType] = useState(profile?.type ?? '')
  return (
    <form className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); onDone({ start: month && year ? `${month} ${year}` : '', age, type, egresado: profile?.egresado }) }}>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[16px] font-semibold text-ink">1. ¿Cuándo comenzó el acogimiento? <span className="font-normal text-ink-muted">(aproximado)</span></legend>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Mes">{(id) => <Select id={id} value={month} onChange={setMonth} options={MONTHS} placeholder="Mes" />}</Field>
          <Field label="Año">{(id) => <Select id={id} value={year} onChange={setYear} options={YEARS} placeholder="Año" />}</Field>
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-[16px] font-semibold text-ink">2. ¿Qué edad tiene el niño, niña o adolescente?</legend>
        <div className="grid grid-cols-2 gap-2" role="radiogroup">
          {['0 a 2 años', '3 a 5 años', '6 a 11 años', '12 a 17 años'].map((o) => <Radio key={o} name="age" value={o} checked={age === o} onChange={setAge}>{o}</Radio>)}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-[16px] font-semibold text-ink">3. Tipo de acogimiento</legend>
        <div className="flex flex-col gap-2" role="radiogroup">
          {[['Externo', 'sin vínculo previo'], ['Extenso', 'familiares o cercanos'], ['De urgencia', 'por un período breve']].map(([o, d]) => (
            <Radio key={o} name="type" value={o} checked={type === o} onChange={setType}>{o} <span className="font-normal text-ink-muted">· {d}</span></Radio>
          ))}
        </div>
      </fieldset>
      <p className="flex items-start gap-2 rounded-xl bg-sage-50 p-3 text-sm text-sage-700">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> Nunca te pediremos el nombre, RUT, fecha de nacimiento ni ubicación del niño.
      </p>
      <div className="flex flex-col-reverse gap-2 @md:flex-row @md:justify-between">
        {onSkip && <Button variant="ghost" size="lg" onClick={onSkip}>Omitir por ahora</Button>}
        <Button type="submit" size="lg">{submitLabel}</Button>
      </div>
    </form>
  )
}

function ProfileSetup() {
  const { go, set, notify } = useProto()
  return (
    <div className="mx-auto w-full max-w-[560px] px-4 py-6 @3xl:py-10">
      <PageTitle kicker="Paso 3 de 3 · Opcional" title="Cuéntanos en qué momento estás" sub="Con 3 respuestas ajustamos las sugerencias a tu etapa. Puedes cambiarlas o borrarlas cuando quieras." />
      <ProfileForm onDone={(p) => { set({ profile: p }); go('home'); notify('Perfil guardado.') }} onSkip={() => { set({ profile: null }); go('home') }} />
    </div>
  )
}

/* B6 / B16 — Inicio de familia */
function FamilyHome() {
  const { profile, go, ask, linked } = useProto()
  const stage = stageOf(profile)
  const months = monthsSince(profile?.start)
  const cards = stage ? STAGE_CARDS[stage] : null
  const stageName = STAGES.find((s) => s.id === stage)?.name
  const askGo = (q: string) => { go('chat'); ask(q) }
  return (
    <Page>
      <p className="text-sm text-ink-muted">Buenas noches</p>
      <h1 className="text-[26px] leading-tight font-semibold text-ink">Hola, ¿cómo estás hoy?</h1>
      {stage === 'post' ? (
        <Card className="mt-5 border-sage-100 bg-sage-50 p-5">
          <Heart className="size-6 text-sage-600" aria-hidden />
          <p className="mt-2 text-[17px] font-semibold text-ink">Seguimos contigo después del egreso</p>
          <p className="text-[15px] text-ink-soft">Despedirse también es parte del cuidado. Aquí encontrarás apoyo para el duelo, el autocuidado y la continuidad de los vínculos.</p>
        </Card>
      ) : stage ? (
        <button type="button" onClick={() => go('timeline')} className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-petrol-100 bg-petrol-50 p-4 text-left hover:bg-petrol-100">
          <CalendarRange className="size-6 shrink-0 text-petrol-600" aria-hidden />
          <span className="flex-1"><b className="block text-[15px] text-petrol-800">{stageName}</b><span className="text-sm text-ink-soft">Mes {months} aprox. del acogimiento · {profile?.age}</span></span>
          <ChevronRight className="size-5 text-petrol-600" aria-hidden />
        </button>
      ) : (
        <Card className="mt-4 flex flex-col gap-3 p-4 @md:flex-row @md:items-center">
          <p className="flex-1 text-[15px] text-ink-soft"><b className="text-ink">Completa tu perfil</b> para recibir sugerencias según tu etapa. Son 3 preguntas opcionales.</p>
          <Button variant="soft" onClick={() => go('profile')}>Completar</Button>
        </Card>
      )}
      <button type="button" onClick={() => go('chat')} className="mt-4 flex min-h-14 w-full items-center gap-3 rounded-[22px] border border-sand-300 bg-surface px-4 text-left text-[16px] text-ink-muted shadow-soft hover:border-petrol-200">
        <MessageCircle className="size-5 text-petrol-600" aria-hidden /> Escribe tu duda…
      </button>
      {cards && (
        <section className="mt-6" aria-labelledby="sug">
          <h2 id="sug" className="text-[17px] font-semibold text-ink">{stage === 'post' ? 'Para este momento' : 'Sugerido para tu etapa'}</h2>
          <ul className="mt-3 grid gap-3 @2xl:grid-cols-3">
            {cards.map((c) => (
              <li key={c.title}>
                <button type="button" onClick={() => askGo(c.q)} className="flex h-full w-full flex-col items-start gap-2 rounded-[var(--radius-card)] border border-sand-200 bg-surface p-4 text-left shadow-soft hover:border-petrol-200">
                  <Badge tone="petrol">{CATEGORIES[c.cat].friendly}</Badge>
                  <span className="text-[16px] font-semibold text-ink">{c.title}</span>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-petrol-700">Preguntar <ArrowRight className="size-4" /></span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink-muted">Sugerencias solo dentro del sitio, sin notificaciones externas.</p>
        </section>
      )}
      <section className="mt-6 grid gap-3 @2xl:grid-cols-2">
        {linked ? (
          <Card className="p-4">
            <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Mi dupla</p>
            <p className="mt-1 text-[16px] font-semibold text-ink">{DUPLA_DEMO.members.map((m) => m.name).join(' y ')}</p>
            <p className="text-sm text-ink-soft">{DUPLA_DEMO.hours}</p>
            <Button className="mt-3" size="sm" variant="secondary" onClick={() => go('dupla')}>Ver contacto</Button>
          </Card>
        ) : (
          <Card className="p-4">
            <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Canales de ayuda</p>
            <p className="mt-1 text-[15px] text-ink-soft">Tu cuenta no está asociada a una dupla. Si recibes un nuevo enlace, podrás asociarte.</p>
            <Button className="mt-3" size="sm" variant="secondary" onClick={() => go('dupla')}>Ver canales generales</Button>
          </Card>
        )}
        <Card className="p-4">
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Última conversación</p>
          <p className="mt-1 text-[16px] font-semibold text-ink">{HISTORY_DEMO[0].title}</p>
          <p className="text-sm text-ink-soft">{HISTORY_DEMO[0].date}</p>
          <Button className="mt-3" size="sm" variant="secondary" onClick={() => go('history')}>Mis conversaciones</Button>
        </Card>
      </section>
    </Page>
  )
}

/* B8 — Mi acogimiento */
function Timeline() {
  const { profile, go, ask } = useProto()
  const stage = stageOf(profile)
  const months = monthsSince(profile?.start)
  if (!profile || !profile.start)
    return (
      <Page narrow>
        <PageTitle title="Mi acogimiento" />
        <Card><EmptyState icon={<CalendarRange className="size-6" />} title="Aún no indicas cuándo comenzó" action={<Button onClick={() => go('profile')}>Completar perfil</Button>}>Con el mes y año aproximado podemos mostrarte tu línea de tiempo.</EmptyState></Card>
      </Page>
    )
  const idx = STAGES.findIndex((s) => s.id === stage)
  return (
    <Page>
      <PageTitle kicker="Acompañamiento por etapa" title="Mi acogimiento" sub={stage === 'post' ? 'El acogimiento terminó. Aquí sigue tu acompañamiento.' : `Llevas cerca de ${months} meses de acogimiento, desde ${profile.start.toLowerCase()}.`} />
      <ol className="relative flex flex-col gap-0 @4xl:flex-row @4xl:gap-0" aria-label="Etapas de referencia del acogimiento">
        {STAGES.map((s, i) => {
          const done = i < idx
          const current = i === idx
          return (
            <li key={s.id} className="relative flex gap-3 pb-6 @4xl:flex-1 @4xl:flex-col @4xl:items-center @4xl:pb-0 @4xl:text-center" aria-current={current ? 'step' : undefined}>
              {i < STAGES.length - 1 && (
                <span className={cx('absolute top-9 left-[17px] h-[calc(100%-36px)] w-0.5 @4xl:top-[17px] @4xl:left-[calc(50%+18px)] @4xl:h-0.5 @4xl:w-[calc(100%-36px)]', done ? 'bg-petrol-500' : 'bg-sand-200')} aria-hidden />
              )}
              <span className={cx('relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold', current ? 'border-petrol-600 bg-petrol-600 text-white ring-4 ring-petrol-100' : done ? 'border-petrol-500 bg-surface text-petrol-600' : 'border-sand-300 bg-surface text-ink-muted')}>
                {done ? <Check className="size-4" /> : i + 1}
              </span>
              <div className="@4xl:mt-3 @4xl:px-2">
                <p className={cx('text-[16px] font-semibold', current ? 'text-petrol-800' : 'text-ink')}>{s.name}</p>
                <p className="text-sm text-ink-muted">{s.range}</p>
                {current && <Badge tone="petrol" className="mt-1.5">Estás aquí{stage !== 'post' ? ` · mes ${months}` : ''}</Badge>}
              </div>
            </li>
          )
        })}
      </ol>
      <p className="mt-4 flex items-start gap-2 rounded-xl bg-sand-50 p-3 text-sm text-ink-soft">
        <Info className="mt-0.5 size-4 shrink-0 text-petrol-600" aria-hidden />
        Los 18 meses son una referencia, no un plazo. En la práctica muchos acogimientos duran más, y eso no significa que algo esté mal.
      </p>
      {stage && STAGE_CARDS[stage] && (
        <section className="mt-6">
          <h2 className="text-[17px] font-semibold text-ink">Contenido para esta etapa</h2>
          <ul className="mt-3 grid gap-3 @2xl:grid-cols-3">
            {STAGE_CARDS[stage].map((c) => (
              <li key={c.title}>
                <button type="button" onClick={() => { go('chat'); ask(c.q) }} className="flex h-full w-full flex-col items-start gap-2 rounded-[var(--radius-card)] border border-sand-200 bg-surface p-4 text-left shadow-soft hover:border-petrol-200">
                  <Badge tone="petrol">{CATEGORIES[c.cat].friendly}</Badge>
                  <span className="text-[16px] font-semibold text-ink">{c.title}</span>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-petrol-700">Preguntar <ArrowRight className="size-4" /></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Button className="mt-6" variant="ghost" onClick={() => go('settings')}>Editar fecha o perfil</Button>
    </Page>
  )
}

/* B9 — Mi dupla */
function MyDupla() {
  const { linked, open, notify } = useProto()
  if (!linked)
    return (
      <Page narrow>
        <PageTitle title="Canales de ayuda" sub="Tu cuenta no está asociada a una dupla. Conservas tu perfil e historial." />
        <NationalChannels />
        <Banner tone="info">Si un nuevo programa te acompaña, pide a tu dupla un enlace de invitación para asociar tu cuenta.</Banner>
      </Page>
    )
  return (
    <Page narrow>
      <PageTitle kicker={DUPLA_DEMO.program} title="Mi dupla" sub="Las personas del programa FAE que acompañan a tu familia." />
      <div className="grid gap-3 @md:grid-cols-2">
        {DUPLA_DEMO.members.map((m) => (
          <Card key={m.name} className="flex items-center gap-3 p-4">
            <span className="flex size-12 items-center justify-center rounded-full bg-petrol-50 text-petrol-600"><UserRound className="size-6" aria-hidden /></span>
            <div><p className="text-[16px] font-semibold text-ink">{m.name}</p><p className="text-sm text-ink-soft">{m.role}</p></div>
          </Card>
        ))}
      </div>
      <Card className="mt-3 divide-y divide-sand-100">
        {[
          { icon: <Phone className="size-5" />, l: 'Teléfono', v: DUPLA_DEMO.phone, a: 'Llamar' },
          { icon: <MessageCircle className="size-5" />, l: 'WhatsApp', v: DUPLA_DEMO.whatsapp, a: 'Abrir' },
          { icon: <Mail className="size-5" />, l: 'Correo', v: DUPLA_DEMO.email, a: 'Escribir' },
        ].map((r) => (
          <div key={r.l} className="flex items-center gap-3 p-4">
            <span className="text-petrol-600" aria-hidden>{r.icon}</span>
            <div className="min-w-0 flex-1"><p className="text-sm text-ink-muted">{r.l}</p><p className="truncate text-[15px] font-medium text-ink">{r.v}</p></div>
            <Button size="sm" variant="secondary" onClick={() => notify(`${r.l}: acción simulada.`)}>{r.a}</Button>
          </div>
        ))}
        <div className="flex items-center gap-3 p-4">
          <Clock className="size-5 text-petrol-600" aria-hidden />
          <div><p className="text-sm text-ink-muted">Horario de atención</p><p className="text-[15px] font-medium text-ink">{DUPLA_DEMO.hours}</p></div>
        </div>
        <div className="flex items-center gap-3 p-4">
          <ShieldCheck className="size-5 text-alert" aria-hidden />
          <div><p className="text-sm text-ink-muted">Fuera de horario</p><p className="text-[15px] font-medium text-ink">{DUPLA_DEMO.emergency}</p></div>
        </div>
      </Card>
      <Button className="mt-4" full size="lg" icon={<MessageSquareHeart className="size-5" />} onClick={() => open({ type: 'bridge', scenario: 'A01' })}>Preparar un mensaje para mi dupla</Button>
      <p className="mt-2 text-center text-sm text-ink-muted">Tu dupla no ve tus conversaciones con el asistente.</p>
      <DemoTag>Datos de contacto demostrativos</DemoTag>
    </Page>
  )
}

/* B12 — Historial */
function HistoryScreen() {
  const { notify, go } = useProto()
  const [items, setItems] = useState(HISTORY_DEMO)
  return (
    <Page narrow>
      <PageTitle title="Mis conversaciones" sub="Últimos 90 días. Solo tú puedes verlas." />
      {items.length === 0 ? (
        <Card><EmptyState icon={<History className="size-6" />} title="No tienes conversaciones guardadas" action={<Button onClick={() => go('chat')}>Hacer una pregunta</Button>}>Cuando converses con el asistente, aparecerán aquí durante 90 días.</EmptyState></Card>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((h) => (
            <li key={h.id}>
              <Card className="flex items-center gap-2 p-2 pl-4">
                <button type="button" onClick={() => go('chat')} className="min-h-12 min-w-0 flex-1 text-left">
                  <p className="truncate text-[15px] font-semibold text-ink">{h.title}</p>
                  <p className="flex items-center gap-2 text-sm text-ink-muted">{h.date} {h.level === 'amarillo' && <Badge tone="amber">Se recomendó la dupla</Badge>}</p>
                </button>
                <Button variant="ghost" size="sm" aria-label={`Borrar conversación ${h.title}`} icon={<Trash2 className="size-4" />} onClick={() => { setItems(items.filter((i) => i.id !== h.id)); notify('Conversación borrada.') }}>
                  <span className="hidden @md:inline">Borrar</span>
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </Page>
  )
}

/* B13–B15 — Configuración y privacidad */
function SettingsScreen() {
  const { open, set, profile, textScale, go, notify } = useProto()
  const [editing, setEditing] = useState(false)
  return (
    <Page narrow>
      <PageTitle title="Configuración y privacidad" />
      <section className="flex flex-col gap-3">
        <h2 className="text-[17px] font-semibold text-ink">Mi perfil de etapa</h2>
        {editing ? (
          <Card className="p-4"><ProfileForm submitLabel="Guardar cambios" onDone={(p) => { set({ profile: p }); setEditing(false); notify('Perfil actualizado.') }} onSkip={() => setEditing(false)} /></Card>
        ) : (
          <Card className="p-4">
            {profile?.start ? (
              <dl className="grid grid-cols-1 gap-2 text-[15px] @md:grid-cols-3">
                <div><dt className="text-sm text-ink-muted">Inicio aprox.</dt><dd className="font-medium text-ink">{profile.start}</dd></div>
                <div><dt className="text-sm text-ink-muted">Tramo de edad</dt><dd className="font-medium text-ink">{profile.age || '—'}</dd></div>
                <div><dt className="text-sm text-ink-muted">Tipo</dt><dd className="font-medium text-ink">{profile.type || '—'}</dd></div>
              </dl>
            ) : <p className="text-[15px] text-ink-soft">Sin completar.</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>Editar</Button>
              {profile?.start && <Button size="sm" variant="ghost" onClick={() => { set({ profile: null }); notify('Perfil borrado.') }}>Borrar perfil</Button>}
            </div>
            <div className="mt-4 border-t border-sand-100 pt-3">
              <Checkbox checked={!!profile?.egresado} onChange={(v) => { set({ profile: { start: profile?.start ?? '', age: profile?.age ?? '', type: profile?.type ?? '', egresado: v } }); notify(v ? 'Las sugerencias cambiarán a apoyo post-egreso.' : 'Egreso desmarcado.') }}>
                El niño, niña o adolescente ya egresó de mi hogar
              </Checkbox>
            </div>
          </Card>
        )}
      </section>
      <section className="mt-6 flex flex-col gap-3">
        <h2 className="text-[17px] font-semibold text-ink">Lectura</h2>
        <Card className="p-4">
          <p className="mb-2 flex items-center gap-2 text-[15px] font-medium text-ink"><Type className="size-5 text-petrol-600" aria-hidden /> Tamaño del texto</p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Tamaño del texto">
            {[['Normal', 1], ['Grande', 1.15], ['Muy grande', 1.3]].map(([l, v]) => <Radio key={l} name="scale" value={String(v)} checked={textScale === v} onChange={() => set({ textScale: v as number })}>{l}</Radio>)}
          </div>
        </Card>
      </section>
      <section className="mt-6 flex flex-col gap-3">
        <h2 className="text-[17px] font-semibold text-ink">Mis datos</h2>
        <Card className="divide-y divide-sand-100">
          <div className="flex items-start gap-3 p-4"><EyeOff className="mt-0.5 size-5 text-sage-600" aria-hidden /><p className="text-[15px] text-ink-soft">Tu dupla y el Observatorio <b className="text-ink">no ven</b> tus conversaciones.</p></div>
          <button type="button" onClick={() => open({ type: 'download' })} className="flex min-h-14 w-full items-center gap-3 p-4 text-left hover:bg-sand-50"><Download className="size-5 text-petrol-600" aria-hidden /><span className="flex-1 text-[15px] font-medium text-ink">Descargar mis datos</span><ChevronRight className="size-5 text-ink-muted" /></button>
          <button type="button" onClick={() => open({ type: 'confirm-delete-account' })} className="flex min-h-14 w-full items-center gap-3 p-4 text-left hover:bg-alert-soft"><Trash2 className="size-5 text-alert" aria-hidden /><span className="flex-1 text-[15px] font-medium text-alert">Borrar mi cuenta y mis datos</span><ChevronRight className="size-5 text-ink-muted" /></button>
        </Card>
        <p className="text-sm text-ink-muted">Para otros derechos (rectificación, oposición, bloqueo) escribe a: [canal por definir].</p>
      </section>
      <Button className="mt-6" variant="secondary" full icon={<LogOut className="size-4" />} onClick={() => go('welcome', 'open')}>Cerrar sesión en este dispositivo</Button>
    </Page>
  )
}

function More() {
  const { go } = useProto()
  const items = [
    { s: 'history' as const, l: 'Mis conversaciones', i: <History className="size-5" /> },
    { s: 'settings' as const, l: 'Configuración y privacidad', i: <Settings className="size-5" /> },
    { s: 'about' as const, l: 'Acerca del asistente', i: <Info className="size-5" /> },
    { s: 'timeline' as const, l: 'Mi acogimiento', i: <CalendarRange className="size-5" /> },
    { s: 'dupla' as const, l: 'Mi dupla', i: <Users className="size-5" /> },
  ]
  return (
    <Page narrow>
      <PageTitle title="Más opciones" />
      <Card className="divide-y divide-sand-100">
        {items.map((x) => (
          <button key={x.s} type="button" onClick={() => go(x.s)} className="flex min-h-14 w-full items-center gap-3 px-4 text-left hover:bg-sand-50">
            <span className="text-petrol-600" aria-hidden>{x.i}</span>
            <span className="flex-1 text-[16px] font-medium text-ink">{x.l}</span>
            <ChevronRight className="size-5 text-ink-muted" aria-hidden />
          </button>
        ))}
      </Card>
      <Button className="mt-4" variant="secondary" full icon={<LogOut className="size-4" />} onClick={() => go('welcome', 'open')}>Cerrar sesión</Button>
    </Page>
  )
}

function AboutFamily() {
  return (
    <Page narrow>
      <PageTitle kicker="Acerca del asistente" title="Qué puedo y qué no puedo hacer" />
      <Alert level="info" title="Soy un asistente de orientación">Respondo con la bibliografía del Observatorio. No reemplazo a tu dupla ni doy asesoría legal o médica. Si alguien está en peligro, usa <b>Ayuda ahora</b>.</Alert>
    </Page>
  )
}
