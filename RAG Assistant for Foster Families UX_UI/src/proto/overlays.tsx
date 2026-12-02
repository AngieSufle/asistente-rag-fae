import { useEffect, useState } from 'react'
import { BookOpen, Clock, Copy, ExternalLink, Mail, MapPin, MessageCircle, Navigation, ShieldCheck, LocateFixed, AlertTriangle, Download, Trash2, Link2, Archive, FileText } from 'lucide-react'
import { Alert, Badge, Banner, Button, Checkbox, DemoTag, Field, Select, Sheet, Spinner, inputCls, Radio } from '../ds/ui'
import { CATEGORIES, COMUNAS_DEMO, DUPLA_DEMO, REGIONS, SCENARIOS, SOURCES, URGENCIAS_DEMO } from '../data/content'
import { useProto } from './store'
import { DuplaMini, NationalChannels, ChannelRow } from './chat'
import { fetchBridge } from '../live/api'

export function Overlays() {
  const { overlay } = useProto()
  if (!overlay) return null
  switch (overlay.type) {
    case 'help':
      return <HelpSheet />
    case 'cite':
      return <CiteSheet id={overlay.id} />
    case 'bridge':
      return <BridgeSheet scenario={overlay.scenario} />
    case 'limits':
      return <LimitsSheet />
    case 'zone':
      return <ZoneSheet />
    case 'nearby':
      return <NearbySheet />
    case 'confirm-clear':
      return <ConfirmClear />
    case 'confirm-delete-account':
      return <ConfirmDeleteAccount />
    case 'download':
      return <DownloadSheet />
    case 'not-useful':
      return <NotUsefulSheet />
    case 'new-invite':
      return <NewInviteSheet />
    case 'confirm-retire':
      return <ConfirmRetire />
    case 'infographic':
      return <InfographicSheet />
  }
}

/* A11 — Panel de ayuda inmediata */
function HelpSheet() {
  const { close, open, area, live } = useProto()
  return (
    <Sheet open onClose={close} tone="alert" title={<span className="flex items-center gap-2 text-alert-strong">Ayuda ahora</span>}>
      <p className="mb-3 text-[15px] text-ink-soft">Si alguien está en peligro, llama ahora. Estos canales funcionan aunque el asistente no esté disponible.</p>
      <NationalChannels big />
      {area === 'family' && (
        <div className="mt-3">
          <DuplaMini />
        </div>
      )}
      <div className="mt-4 grid grid-cols-1 gap-2 @md:grid-cols-2">
        <Button variant="secondary" icon={<MapPin className="size-4" />} onClick={() => open({ type: 'zone' })}>
          Ver canales de mi zona
        </Button>
        <Button variant="secondary" icon={<LocateFixed className="size-4" />} onClick={() => open({ type: 'nearby' })}>
          Ver ayuda cercana
        </Button>
      </div>
      <p className="mt-4 text-xs text-ink-muted">{live ? 'Canales configurados por el Observatorio. Los marcados "Por validar" están pendientes de confirmación por el Observatorio.' : 'Canales configurados por el Observatorio. Los marcados "Por validar" son marcadores del prototipo.'}</p>
    </Sheet>
  )
}

/* A7 — Detalle de fuente */
function CiteSheet({ id }: { id: string }) {
  const { close, notify, live } = useProto()
  const s = SOURCES[id]
  if (!s) return null
  return (
    <Sheet open onClose={close} title="Fuente de esta información">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Badge tone="petrol">{s.cat} · {CATEGORIES[s.cat].friendly}</Badge>
          <Badge tone="outline">{s.type}</Badge>
          {s.vigencia === 'vigente' ? <Badge tone="sage">Vigente</Badge> : <Badge tone="amber" icon={<Clock className="size-3" />}>{s.vigencia === 'diferida' ? 'Vigencia diferida' : 'Derogada'}</Badge>}
        </div>
        <div>
          <h3 className="text-[18px] leading-snug font-semibold text-ink">{s.title}</h3>
          <p className="mt-1 text-[15px] text-ink-soft">{s.authors}{s.year ? ` (${s.year})` : ''}{s.page ? ` · p. ${s.page}` : ''}</p>
        </div>
        {s.vigencia !== 'vigente' && (
          <Alert level="amarillo" title={s.vigencia === 'diferida' ? 'Esta norma todavía no se aplica' : 'Esta norma ya no está vigente'}>
            {s.vigenciaNote}
          </Alert>
        )}
        <figure className="rounded-2xl border-l-4 border-petrol-500 bg-sand-50 p-4">
          <figcaption className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">
            <BookOpen className="size-4" aria-hidden /> Extracto usado {s.demoExcerpt && <DemoTag>Demo</DemoTag>}
          </figcaption>
          <blockquote className="text-[15px] leading-relaxed text-ink">"{s.excerpt}"</blockquote>
        </figure>
        <Button variant="secondary" icon={<ExternalLink className="size-4" />} onClick={() => (live && s.url ? window.open(s.url, '_blank', 'noopener') : notify(s.url ? `Se abriría ${s.url} (simulado).` : 'Enlace al documento por cargar en el backoffice.'))}>
          Abrir documento original
        </Button>
      </div>
    </Sheet>
  )
}

/* A2 — Aviso de límites */
function LimitsSheet() {
  const { close, set, go } = useProto()
  return (
    <Sheet open onClose={close} title="Antes de empezar" footer={<Button full size="lg" onClick={() => { set({ limitsAccepted: true }); go('chat') }}>Entendido</Button>}>
      <LimitsContent />
    </Sheet>
  )
}

export function LimitsContent() {
  return (
    <div className="flex flex-col gap-3 text-[16px] leading-relaxed text-ink">
      <p>Soy un asistente que te orienta con información de la bibliografía del Observatorio de Familias de Acogida.</p>
      <ul className="flex flex-col gap-2">
        {[
          'No reemplazo a tu dupla ni doy asesoría legal o médica.',
          'No decido sobre casos particulares.',
          'Si no tengo información validada, te lo digo.',
          'Sin cuenta, tu conversación no se guarda.',
        ].map((t) => (
          <li key={t} className="flex gap-2">
            <ShieldCheck className="mt-1 size-5 shrink-0 text-sage-600" aria-hidden />
            {t}
          </li>
        ))}
      </ul>
      <Alert level="rojo" title="Si alguien está en peligro">Usa el botón <b>Ayuda ahora</b>, arriba a la derecha.</Alert>
    </div>
  )
}

/* A12 — Canales por región */
function useLocate() {
  const [state, setState] = useState<'idle' | 'asking' | 'done'>('idle')
  useEffect(() => {
    if (state !== 'asking') return
    const t = setTimeout(() => setState('done'), 1300)
    return () => clearTimeout(t)
  }, [state])
  return [state, setState] as const
}

function LocationNote() {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-petrol-50 p-3 text-sm text-petrol-800">
      <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
      Usamos tu ubicación solo en tu celular para mostrarte ayuda de tu zona; no la guardamos ni la enviamos.
    </p>
  )
}

function ZoneSheet() {
  const { close, area } = useProto()
  const [loc, setLoc] = useLocate()
  const [region, setRegion] = useState(area === 'family' ? DUPLA_DEMO.region : '')
  const effective = loc === 'done' ? 'Los Lagos' : region
  return (
    <Sheet open onClose={close} title="Canales de mi zona">
      <div className="flex flex-col gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">Nacionales · siempre primero</p>
          <NationalChannels />
        </div>
        <LocationNote />
        <Button variant="secondary" icon={<LocateFixed className="size-4" />} loading={loc === 'asking'} onClick={() => setLoc('asking')}>
          {loc === 'done' ? 'Ubicación detectada: Los Lagos (simulado)' : 'Usar mi ubicación'}
        </Button>
        <Field label="O elige tu región" hint={area === 'family' ? 'Sugerida según la región de tu dupla.' : undefined}>
          {(id, d) => <Select id={id} describedBy={d} value={effective} onChange={(v) => { setRegion(v); setLoc('idle') }} options={REGIONS} placeholder="Selecciona una región" />}
        </Field>
        {effective && (
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">Región {effective}</p>
            <ul className="flex flex-col gap-2">
              <ChannelRow c={{ id: 'reg', name: '[Canal regional por validar]', purpose: 'Orientación y protección de derechos en tu región', hours: '[Horario por validar]', phone: '[N.º por validar]', level: 'regional', validated: false }} />
            </ul>
          </div>
        )}
      </div>
    </Sheet>
  )
}

/* A13 — Ayuda cercana */
function NearbySheet() {
  const { close, notify } = useProto()
  const [loc, setLoc] = useLocate()
  const [region, setRegion] = useState('')
  const [comuna, setComuna] = useState('')
  const show = loc === 'done' || (region && comuna)
  return (
    <Sheet open onClose={close} title="Urgencias de salud cercanas">
      <div className="flex flex-col gap-4">
        <Alert level="rojo" title="¿Es una emergencia vital?">
          Llama primero al <b>131 (SAMU)</b> o al <b>133</b>.
          <div className="mt-2">
            <Button size="sm" variant="help" onClick={() => notify('Llamada simulada a 131.')}>Llamar al 131</Button>
          </div>
        </Alert>
        <LocationNote />
        <Button icon={<LocateFixed className="size-4" />} loading={loc === 'asking'} onClick={() => setLoc('asking')}>
          Permitir ubicación
        </Button>
        <details className="rounded-xl border border-sand-200 p-3" open={loc === 'idle' && !!region}>
          <summary className="min-h-8 cursor-pointer text-[15px] font-semibold text-ink">Prefiero elegir región y comuna</summary>
          <div className="mt-3 flex flex-col gap-3">
            <Field label="Región">{(id) => <Select id={id} value={region} onChange={(v) => { setRegion(v); setComuna('') }} options={Object.keys(COMUNAS_DEMO)} placeholder="Selecciona" />}</Field>
            <Field label="Comuna">{(id) => <Select id={id} value={comuna} onChange={setComuna} options={COMUNAS_DEMO[region] ?? []} placeholder={region ? 'Selecciona' : 'Primero elige región'} forced={region ? undefined : 'disabled'} />}</Field>
          </div>
        </details>
        {loc === 'asking' && <Spinner label="Calculando distancias en tu celular…" />}
        {show && (
          <ul className="flex flex-col gap-2" aria-label="Tres urgencias más cercanas">
            {URGENCIAS_DEMO.map((u) => (
              <li key={u.name} className="rounded-2xl border border-sand-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[15px] font-semibold text-ink">{u.name}</p>
                  <Badge tone="outline">≈ {u.km.toString().replace('.', ',')} km</Badge>
                </div>
                <p className="text-sm text-ink-soft">{u.address}</p>
                <p className="text-sm text-ink-soft">{u.hours}</p>
                <Button className="mt-2" size="sm" variant="secondary" icon={<Navigation className="size-4" />} onClick={() => notify('Se abriría el mapa del celular solo con la dirección de destino (simulado).')}>
                  Cómo llegar
                </Button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-ink-muted">Fuente prevista: capa pública de establecimientos de salud del Ministerio de Salud. Datos del prototipo: demostrativos.</p>
      </div>
    </Sheet>
  )
}

/* B10/B11 — Puente a la dupla */
function wordCount(t: string) {
  return t.trim() ? t.trim().split(/\s+/).length : 0
}
function BridgeSheet({ scenario }: { scenario: string }) {
  const { close, area, linked, notify, live, history } = useProto()
  const [text, setText] = useState(SCENARIOS[scenario]?.bridgeDraft ?? '')
  const [loading, setLoading] = useState(live)
  // En modo real, el borrador (≤120 palabras, sin datos del niño) lo redacta el asistente a partir de la conversación.
  useEffect(() => {
    if (!live) return
    let cancel = false
    fetchBridge(history())
      .then((d) => !cancel && setText(d))
      .catch(() => !cancel && notify('No pude preparar el borrador. Puedes escribirlo tú aquí.', 'error'))
      .finally(() => !cancel && setLoading(false))
    return () => {
      cancel = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const words = wordCount(text)
  const over = words > 120
  const pii = /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/.test(text)
  const withDupla = area === 'family' && linked
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(text)
    } catch {
      /* el portapapeles puede no estar disponible en el iframe */
    }
    notify('Mensaje copiado. No guardamos este borrador.')
  }
  return (
    <Sheet
      open
      onClose={close}
      title="Mensaje para tu dupla"
      footer={
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-1 gap-2 @md:grid-cols-3">
            <Button icon={<Copy className="size-4" />} onClick={copy} disabled={over || !text.trim()}>Copiar</Button>
            {withDupla && (
              <>
                <Button variant="secondary" icon={<MessageCircle className="size-4" />} disabled={over || !text.trim()} onClick={() => notify('WhatsApp simulado: se abriría con el mensaje y el número de tu dupla. No se envía nada.')}>
                  WhatsApp
                </Button>
                <Button variant="secondary" icon={<Mail className="size-4" />} disabled={over || !text.trim()} onClick={() => notify('Correo simulado: se abriría tu app de correo con el destinatario completado.')}>
                  Correo
                </Button>
              </>
            )}
          </div>
          <Button variant="ghost" onClick={close}>Cancelar</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {withDupla ? (
          <p className="rounded-xl bg-petrol-50 p-3 text-sm text-petrol-800">
            Para: <b>{DUPLA_DEMO.members.map((m) => `${m.name} (${m.role.toLowerCase()})`).join(' y ')}</b> · {DUPLA_DEMO.program}
          </p>
        ) : (
          <Banner tone="info">Sin cuenta puedes copiar el mensaje y enviarlo a quien corresponda. {area === 'family' && !linked && 'Tu cuenta no está asociada a una dupla.'}</Banner>
        )}
        {loading && <Spinner label="Preparando tu borrador…" />}
        <p className="text-[15px] text-ink-soft">Preparé un borrador con qué ocurrió, cuándo, qué hiciste y qué ayuda necesitas. Revísalo y cámbialo como quieras.</p>
        <Field label="Tu mensaje" error={over ? 'El mensaje supera las 120 palabras. Acórtalo un poco.' : pii ? 'Parece que incluiste un RUT. Por privacidad, quítalo antes de enviar.' : undefined}>
          {(id, d) => (
            <textarea id={id} aria-describedby={d} value={text} onChange={(e) => setText(e.target.value)} rows={8} className={inputCls(over || pii) + ' py-3 leading-relaxed'} />
          )}
        </Field>
        <p className={`-mt-2 text-right text-sm tabular-nums ${over ? 'font-semibold text-alert' : 'text-ink-muted'}`}>{words} / 120 palabras</p>
        <p className="flex items-start gap-2 rounded-xl bg-sand-50 p-3 text-sm text-ink-soft">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sage-600" aria-hidden />
          No incluyas el nombre, RUT ni datos que identifiquen al niño, niña o adolescente. El mensaje se envía desde tu teléfono y no lo guardamos.
        </p>
        {!withDupla && (
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">Canales generales</p>
            <NationalChannels />
          </div>
        )}
        {!live && <DemoTag>Acciones simuladas: no se envía ningún mensaje</DemoTag>}
      </div>
    </Sheet>
  )
}

function ConfirmClear() {
  const { close, clearChat, area, notify } = useProto()
  return (
    <Sheet open onClose={close} side="center" title={area === 'open' ? '¿Borrar esta conversación?' : '¿Empezar una nueva conversación?'}
      footer={<div className="flex flex-col-reverse gap-2 @md:flex-row @md:justify-end"><Button variant="ghost" onClick={close}>Cancelar</Button><Button variant={area === 'open' ? 'danger' : 'primary'} onClick={() => { clearChat(); notify(area === 'open' ? 'Conversación borrada.' : 'Conversación guardada en tu historial.') }}>{area === 'open' ? 'Borrar' : 'Nueva conversación'}</Button></div>}>
      <p className="text-[15px] text-ink-soft">{area === 'open' ? 'Se elimina de este dispositivo y no se puede recuperar. Solo quedan métricas agregadas sin datos personales.' : 'La conversación actual queda en "Mis conversaciones" durante 90 días.'}</p>
    </Sheet>
  )
}

function ConfirmDeleteAccount() {
  const { close, go, notify } = useProto()
  const [ok, setOk] = useState(false)
  const [txt, setTxt] = useState('')
  return (
    <Sheet open onClose={close} title="Borrar mi cuenta y mis datos"
      footer={<div className="flex flex-col-reverse gap-2 @md:flex-row @md:justify-end"><Button variant="ghost" onClick={close}>Cancelar</Button><Button variant="danger" icon={<Trash2 className="size-4" />} disabled={!ok || txt.toUpperCase() !== 'BORRAR'} onClick={() => { go('welcome', 'open'); notify('Cuenta borrada (simulado).') }}>Borrar definitivamente</Button></div>}>
      <div className="flex flex-col gap-4">
        <Alert level="amarillo" title="Esta acción no se puede deshacer">Se eliminan tu cuenta, tu perfil de etapa y tu historial. Solo permanecen métricas agregadas que no te identifican.</Alert>
        <p className="text-[15px] text-ink-soft">Si solo quieres un respaldo, primero puedes descargar tus datos.</p>
        <Checkbox checked={ok} onChange={setOk}>Entiendo que mis datos se borrarán de forma permanente.</Checkbox>
        <Field label='Escribe "BORRAR" para confirmar'>{(id) => <input id={id} value={txt} onChange={(e) => setTxt(e.target.value)} className={inputCls()} autoComplete="off" />}</Field>
      </div>
    </Sheet>
  )
}

function DownloadSheet() {
  const { close, notify } = useProto()
  const [busy, setBusy] = useState(false)
  return (
    <Sheet open onClose={close} title="Descargar mis datos">
      <div className="flex flex-col gap-4">
        <p className="text-[15px] text-ink-soft">Recibirás un archivo legible con:</p>
        <ul className="flex flex-col gap-2 text-[15px] text-ink">
          <li className="flex gap-2"><FileText className="size-5 text-petrol-600" aria-hidden /> Tu correo y perfil de etapa</li>
          <li className="flex gap-2"><FileText className="size-5 text-petrol-600" aria-hidden /> Tus conversaciones de los últimos 90 días</li>
          <li className="flex gap-2"><FileText className="size-5 text-petrol-600" aria-hidden /> Versión y fecha del consentimiento aceptado</li>
        </ul>
        <Button icon={<Download className="size-4" />} loading={busy} onClick={() => { setBusy(true); setTimeout(() => { setBusy(false); close(); notify('Descarga simulada lista: mis-datos.json') }, 1200) }}>
          Preparar descarga
        </Button>
      </div>
    </Sheet>
  )
}

function NotUsefulSheet() {
  const { close, notify, overlay, feedback } = useProto()
  const msgId = overlay?.type === 'not-useful' ? overlay.msgId : ''
  const [r, setR] = useState('')
  const opts = ['No respondió mi duda', 'Muy general', 'Difícil de entender', 'Información incompleta', 'Otro motivo']
  return (
    <Sheet open onClose={close} title="¿Qué podemos mejorar?" footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => { feedback(msgId, false); close(); notify('Gracias. Calificación registrada sin datos personales.') }}>Omitir</Button><Button onClick={() => { feedback(msgId, false, r); close(); notify('Gracias. El Observatorio revisará esta respuesta.') }}>Enviar</Button></div>}>
      <p className="mb-3 text-[15px] text-ink-soft">Elegir un motivo es opcional. Llega al Observatorio sin tus datos personales.</p>
      <div className="flex flex-col gap-2" role="radiogroup">
        {opts.map((o) => <Radio key={o} name="motivo" value={o} checked={r === o} onChange={setR}>{o}</Radio>)}
      </div>
    </Sheet>
  )
}

function NewInviteSheet() {
  const { close, notify } = useProto()
  const [label, setLabel] = useState('')
  const [created, setCreated] = useState(false)
  const link = 'https://asistente-fae.demo/i/7Q2K-9XWD'
  return (
    <Sheet open onClose={close} title={created ? 'Enlace listo' : 'Nueva invitación'}
      footer={created ? (
        <div className="grid grid-cols-1 gap-2 @md:grid-cols-3">
          <Button icon={<Copy className="size-4" />} onClick={() => notify('Enlace copiado (simulado).')}>Copiar</Button>
          <Button variant="secondary" icon={<MessageCircle className="size-4" />} onClick={() => notify('WhatsApp simulado.')}>WhatsApp</Button>
          <Button variant="secondary" icon={<Mail className="size-4" />} onClick={() => notify('Correo simulado.')}>Correo</Button>
        </div>
      ) : (
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={close}>Cancelar</Button><Button icon={<Link2 className="size-4" />} onClick={() => setCreated(true)}>Crear enlace</Button></div>
      )}>
      {created ? (
        <div className="flex flex-col gap-3">
          <Banner tone="success">Enlace de un solo uso creado {label && <>para <b>{label}</b></>}. Vence en 30 días.</Banner>
          <div className="flex items-center gap-2 rounded-xl border border-sand-200 bg-sand-50 p-3 font-mono text-sm break-all text-ink">{link}</div>
          <p className="text-sm text-ink-soft">Estado: <Badge tone="amber">Pendiente</Badge>. Cuando la familia lo use verás "Usado", nunca su correo ni sus conversaciones.</p>
          <DemoTag>Enlace demostrativo</DemoTag>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Field label="Etiqueta para reconocerla" optional hint='Usa solo una inicial, por ejemplo "Familia P.". No escribas nombres completos.'>
            {(id, d) => <input id={id} aria-describedby={d} value={label} onChange={(e) => setLabel(e.target.value)} className={inputCls()} placeholder="Familia P." />}
          </Field>
          <p className="text-sm text-ink-soft">Vencimiento: 30 días (parámetro del sistema).</p>
        </div>
      )}
    </Sheet>
  )
}

function ConfirmRetire() {
  const { close, notify } = useProto()
  return (
    <Sheet open onClose={close} side="center" title="¿Retirar este documento?"
      footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={close}>Cancelar</Button><Button variant="danger" icon={<Archive className="size-4" />} onClick={() => { close(); notify('Documento retirado. Puedes restaurarlo desde el historial.') }}>Retirar</Button></div>}>
      <p className="text-[15px] text-ink-soft">Sus fragmentos dejarán de usarse de inmediato en las respuestas. El documento queda en el historial y puedes restaurarlo. La acción queda en la auditoría.</p>
    </Sheet>
  )
}

function InfographicSheet() {
  const { close } = useProto()
  return (
    <Sheet open onClose={close} title="Pasos ante una pataleta">
      <div className="flex flex-col gap-3">
        <div role="img" aria-label="Infografía demostrativa: seis pasos ilustrados para acompañar una pataleta, desde respirar hasta conversar al día siguiente." className="grid aspect-[4/5] grid-cols-2 gap-2 rounded-2xl bg-sage-50 p-4">
          {['Respira', 'Nombra', 'Lugar seguro', 'Sin castigos', 'Rutina', 'Conversa'].map((t, i) => (
            <div key={t} className="flex flex-col items-center justify-center rounded-xl bg-surface p-2 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-petrol-600 font-bold text-white">{i + 1}</span>
              <span className="mt-2 text-sm font-semibold text-ink">{t}</span>
            </div>
          ))}
        </div>
        <p className="text-sm text-ink-soft"><b>Texto alternativo:</b> seis pasos ilustrados para acompañar una pataleta.</p>
        <p className="text-xs text-ink-muted">Imagen curada por el Observatorio (en el prototipo: marcador). El asistente no genera imágenes. <DemoTag>Demo</DemoTag></p>
        <Alert level="info" title="Fuente">Asociada a la categoría CAT-04 · Crianza y preparación.</Alert>
        <p className="flex items-center gap-1 text-xs text-ink-muted"><AlertTriangle className="size-3.5" aria-hidden /> Contenido por validar por el Observatorio.</p>
      </div>
    </Sheet>
  )
}
