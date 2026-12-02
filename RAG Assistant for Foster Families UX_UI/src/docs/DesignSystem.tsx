import type { ReactNode } from 'react'
import {
  LifeBuoy, BookOpen, Phone, MessageCircle, Mic, Volume2, ThumbsUp, ThumbsDown, Leaf, AlertTriangle, OctagonAlert, Info, MapPin, ShieldCheck, Clock, Users, CalendarRange,
  Home, Compass, FileText, Upload, Search, Trash2, Copy, Mail, Link2, Lock, Download, Check, X, ChevronRight, Heart, Settings, History,
} from 'lucide-react'
import { DocPage, Note } from './Frame'
import { COLOR_GROUPS, CONTRAST_PAIRS, contrast, TYPE_SCALE, SPACING, RADII, BREAKPOINTS } from './tokens'
import { Alert, Badge, Banner, Button, Card, Checkbox, EmptyState, Field, HelpNowButton, Pagination, Radio, Select, Skeleton, Spinner, Table, inputCls, type ForcedState, DemoTag } from '../ds/ui'
import { ProtoProvider, convo } from '../proto/store'
import { AssistantMessage, CitationChip, ChannelRow, StepCards, Thinking, UserMessage, DuplaMini, Composer } from '../proto/chat'
import { DocStatusPill, InvitePill } from '../proto/admin'
import { SCENARIOS, NATIONAL_CHANNELS } from '../data/content'
import { BrandMark } from '../ds/brand'

function Block({ title, desc, children, id }: { title: string; desc?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-4 border-b border-sand-200 pb-3">
        <h2 className="text-[20px] font-semibold text-ink">{title}</h2>
        {desc && <p className="mt-1 max-w-3xl text-[15px] text-ink-soft">{desc}</p>}
      </div>
      {children}
    </section>
  )
}
function Spec({ label, children, w = 'auto' }: { label: string; children: ReactNode; w?: string }) {
  return (
    <div className="flex flex-col gap-2" style={{ width: w }}>
      <p className="font-mono text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{label}</p>
      {children}
    </div>
  )
}

const STATES: ForcedState[] = ['normal', 'hover', 'focus', 'disabled', 'loading', 'error']

export function DesignSystem() {
  return (
    <ProtoProvider embedded initial={{ area: 'family' }}>
      <DocPage code="03" title="Design System" intro={<>Sistema visual compartido por las tres áreas. Identidad <b>provisional</b>, alineada conceptualmente con la USS y el Observatorio — reemplazar los tokens de color al recibir el manual oficial. Fuente: Inter. Íconos: Lucide (trazo 2 px).</>}>
        <nav aria-label="Índice del sistema" className="flex flex-wrap gap-2">
          {['Color', 'Contraste', 'Tipografía', 'Espaciado', 'Íconos', 'Grillas', 'Botones', 'Campos', 'Tarjetas', 'Chat', 'Semáforo', 'Navegación', 'Superposiciones', 'Carga y vacíos', 'Datos', 'Línea de tiempo'].map((s) => (
            <a key={s} href={`#ds-${s}`} className="rounded-full border border-sand-200 bg-surface px-3 py-1.5 text-sm font-medium text-ink-soft hover:border-petrol-200 hover:text-petrol-700">{s}</a>
          ))}
        </nav>

        <Block id="ds-Color" title="Paleta y colores semánticos" desc="Neutros cálidos como base; petróleo para confianza; salvia para acompañamiento. Ámbar y rojo se reservan para atención y riesgo.">
          <div className="grid gap-6 lg:grid-cols-2">
            {COLOR_GROUPS.map((g) => (
              <Card key={g.name} className="p-5">
                <p className="font-semibold text-ink">{g.name}</p>
                <p className="mb-4 text-sm text-ink-soft">{g.desc}</p>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {g.tokens.map((t) => (
                    <li key={t.token}>
                      <div className="h-14 rounded-xl border border-black/5" style={{ background: t.hex }} />
                      <p className="mt-1.5 font-mono text-xs font-semibold text-ink">{t.token}</p>
                      <p className="font-mono text-[11px] text-ink-muted uppercase">{t.hex}</p>
                      <p className="text-[11px] leading-snug text-ink-muted">{t.use}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </Block>

        <Block id="ds-Contraste" title="Reglas de contraste" desc="WCAG 2.1 AA: ≥ 4,5:1 para texto normal y ≥ 3:1 para texto grande e íconos. Valores calculados con los tokens reales.">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {CONTRAST_PAIRS.map((p) => {
              const r = contrast(p.fg, p.bg)
              return (
                <div key={p.label} className="rounded-2xl border border-sand-200 p-4" style={{ background: p.bg, color: p.fg }}>
                  <p className="text-[22px] font-semibold">Aa</p>
                  <p className="text-sm">{p.label}</p>
                  <p className="mt-2 font-mono text-sm font-semibold">{r.toFixed(2)}:1 {r >= 4.5 ? '· AA' : r >= 3 ? '· AA grande' : '· No'}</p>
                </div>
              )
            })}
          </div>
          <ul className="mt-4 grid gap-2 text-sm text-ink-soft md:grid-cols-2">
            <li className="flex gap-2"><Check className="size-4 shrink-0 text-sage-600" /> El riesgo se comunica con color + ícono + título + texto.</li>
            <li className="flex gap-2"><Check className="size-4 shrink-0 text-sage-600" /> Foco visible: contorno petrol-500 de 3 px con separación de 2 px.</li>
            <li className="flex gap-2"><Check className="size-4 shrink-0 text-sage-600" /> Texto sobre fondos ámbar y rojo usa amber-ink / alert-strong o ink.</li>
            <li className="flex gap-2"><Check className="size-4 shrink-0 text-sage-600" /> Texto ajustable (Normal, Grande, Muy grande) sin romper el diseño.</li>
          </ul>
        </Block>

        <Block id="ds-Tipografía" title="Tipografía y escala" desc="Inter, sans serif de alta legibilidad. Mínimo 16 px en respuestas y campos; 12 px solo para metadatos no críticos.">
          <Card className="divide-y divide-sand-100">
            {TYPE_SCALE.map((t) => (
              <div key={t.name} className="grid items-baseline gap-2 p-4 md:grid-cols-[140px_1fr_280px]">
                <p className="font-mono text-xs text-ink-muted">{t.name} · {t.size}/{Math.round(t.size * t.lh)} · {t.weight}</p>
                <p className="truncate text-ink" style={{ fontSize: t.size, lineHeight: t.lh, fontWeight: t.weight }}>Orientación para familias de acogida</p>
                <p className="text-sm text-ink-muted">{t.use}</p>
              </div>
            ))}
          </Card>
        </Block>

        <Block id="ds-Espaciado" title="Espaciado, radios y sombras" desc="Base de 4 px. Áreas táctiles mínimas de 44 × 44 px (botones md 44, lg 56).">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="p-5">
              <p className="mb-3 font-semibold text-ink">Espaciado</p>
              <ul className="flex flex-col gap-2">{SPACING.map((s) => <li key={s} className="flex items-center gap-3"><span className="w-10 font-mono text-xs text-ink-muted">{s}</span><span className="h-3 rounded bg-petrol-200" style={{ width: s * 2 }} /></li>)}</ul>
            </Card>
            <Card className="p-5">
              <p className="mb-3 font-semibold text-ink">Radios</p>
              <ul className="grid grid-cols-2 gap-3">{RADII.map((r) => <li key={r.name}><div className="h-14 border-2 border-petrol-500 bg-petrol-50" style={{ borderRadius: Math.min(r.px, 28) }} /><p className="mt-1 font-mono text-xs text-ink">{r.name} · {r.px === 999 ? 'full' : r.px}</p><p className="text-[11px] text-ink-muted">{r.use}</p></li>)}</ul>
            </Card>
            <Card className="p-5">
              <p className="mb-3 font-semibold text-ink">Sombras</p>
              <div className="flex flex-col gap-4">
                <div className="rounded-2xl bg-surface p-4 shadow-soft"><p className="font-mono text-xs">shadow-soft</p><p className="text-xs text-ink-muted">Tarjetas, burbujas</p></div>
                <div className="rounded-2xl bg-surface p-4 shadow-raised"><p className="font-mono text-xs">shadow-raised</p><p className="text-xs text-ink-muted">Hojas, toasts, marcos</p></div>
              </div>
            </Card>
          </div>
        </Block>

        <Block id="ds-Íconos" title="Íconos" desc="Lucide, trazo 2 px, 20 px en navegación y 16 px en botones. Siempre con texto o etiqueta accesible.">
          <Card className="grid grid-cols-4 gap-2 p-5 sm:grid-cols-8 lg:grid-cols-12">
            {[
              [LifeBuoy, 'Ayuda ahora'], [Phone, 'Llamar'], [BookOpen, 'Cita'], [Leaf, 'Verde'], [AlertTriangle, 'Amarillo'], [OctagonAlert, 'Rojo'], [Info, 'Info'], [MessageCircle, 'Asistente'],
              [Mic, 'Dictar'], [Volume2, 'Escuchar'], [ThumbsUp, 'Me sirvió'], [ThumbsDown, 'No me sirvió'], [MapPin, 'Zona'], [ShieldCheck, 'Privacidad'], [Clock, 'Horario'], [Users, 'Dupla'],
              [CalendarRange, 'Etapa'], [Home, 'Inicio'], [Compass, 'Postular'], [FileText, 'Documento'], [Upload, 'Cargar'], [Search, 'Buscar'], [Trash2, 'Borrar'], [Copy, 'Copiar'],
              [Mail, 'Correo'], [Link2, 'Invitación'], [Lock, 'Protegido'], [Download, 'Descargar'], [Heart, 'Post-egreso'], [Settings, 'Ajustes'], [History, 'Historial'], [ChevronRight, 'Avanzar'],
            ].map(([I, l]) => {
              const Icon = I as typeof Phone
              return <div key={l as string} className="flex flex-col items-center gap-1.5 rounded-xl p-2 text-center"><Icon className="size-6 text-ink" aria-hidden /><span className="text-[11px] text-ink-muted">{l as string}</span></div>
            })}
          </Card>
        </Block>

        <Block id="ds-Grillas" title="Grillas responsive" desc="Mobile-first desde 360 px, consultas de contenedor (no de viewport) para que el mismo componente funcione en cualquier marco.">
          <div className="grid gap-4 lg:grid-cols-3">
            {[
              { n: 'Móvil 360', cols: 4, m: 16, g: 12 },
              { n: 'Tablet 768', cols: 8, m: 32, g: 16 },
              { n: 'Escritorio 1440', cols: 12, m: 40, g: 24 },
            ].map((g) => (
              <Card key={g.n} className="p-5">
                <p className="font-semibold text-ink">{g.n}</p>
                <p className="mb-3 text-sm text-ink-muted">{g.cols} columnas · margen {g.m} · separación {g.g}</p>
                <div className="flex h-16 gap-1">{Array.from({ length: g.cols }).map((_, i) => <div key={i} className="flex-1 rounded bg-petrol-50 ring-1 ring-petrol-100" />)}</div>
              </Card>
            ))}
          </div>
          <Table head={['Punto de quiebre', 'Ancho mínimo', 'Comportamiento']} caption="Puntos de quiebre">
            {BREAKPOINTS.map((b) => <tr key={b.name}><td className="px-4 py-3 font-mono text-xs font-semibold">{b.name}</td><td className="px-4 py-3">{b.min}</td><td className="px-4 py-3 text-ink-soft">{b.rule}</td></tr>)}
          </Table>
        </Block>

        <Block id="ds-Botones" title="Botones" desc="Primario, secundario, suave, fantasma, peligro y ayuda inmediata, con sus estados.">
          <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-surface p-5">
            <table className="text-left">
              <thead><tr><th className="pr-6 pb-3 font-mono text-[11px] text-ink-muted uppercase">Variante</th>{STATES.map((s) => <th key={s} className="px-3 pb-3 font-mono text-[11px] text-ink-muted uppercase">{s}</th>)}</tr></thead>
              <tbody>
                {(['primary', 'secondary', 'soft', 'ghost', 'danger', 'help'] as const).map((v) => (
                  <tr key={v}>
                    <td className="pr-6 py-2 font-mono text-xs text-ink">{v}</td>
                    {STATES.map((s) => <td key={s} className="px-3 py-2"><Button variant={v} forced={s} tabIndex={-1}>{v === 'help' ? 'Llamar' : v === 'danger' ? 'Borrar' : 'Continuar'}</Button></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex flex-wrap items-end gap-8">
            <Spec label="Ayuda ahora · normal"><HelpNowButton /></Spec>
            <Spec label="Ayuda ahora · hover"><HelpNowButton forced="hover" /></Spec>
            <Spec label="Ayuda ahora · focus"><HelpNowButton forced="focus" /></Spec>
            <Spec label="Tamaños"><div className="flex items-end gap-2"><Button size="sm">sm 36</Button><Button>md 44</Button><Button size="lg">lg 56</Button></div></Spec>
            <Spec label="Con ícono"><div className="flex gap-2"><Button icon={<Copy className="size-4" />}>Copiar</Button><Button variant="secondary" icon={<Mail className="size-4" />}>Correo</Button></div></Spec>
          </div>
          <Note title="Reglas">El botón Ayuda ahora es rojo con ícono de salvavidas y texto; siempre en la barra superior, nunca oculto tras un menú. "Llamar" usa la variante help solo en canales validados; los canales por validar se muestran deshabilitados.</Note>
        </Block>

        <Block id="ds-Campos" title="Campos, selectores, checkbox y radio">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {(['normal', 'hover', 'focus', 'disabled', 'error'] as ForcedState[]).map((s) => (
              <Spec key={s} label={`Campo · ${s}`}>
                <Field label="Correo electrónico" hint={s === 'error' ? undefined : 'Solo para iniciar sesión.'} error={s === 'error' ? 'Escribe un correo válido.' : undefined}>
                  {(id, d) => <input id={id} aria-describedby={d} tabIndex={-1} defaultValue={s === 'normal' ? '' : 'carolina@correo.cl'} placeholder="nombre@correo.cl" disabled={s === 'disabled'} className={inputCls(false, s)} />}
                </Field>
              </Spec>
            ))}
            <Spec label="Selector">
              <Field label="Región">{(id) => <Select id={id} value="" onChange={() => {}} options={['Los Lagos', 'Ñuble']} placeholder="Selecciona tu región" />}</Field>
            </Spec>
            <Spec label="Checkbox"><Checkbox checked onChange={() => {}}>He leído y acepto el consentimiento informado.</Checkbox><Checkbox checked={false} onChange={() => {}} error>Campo obligatorio sin marcar</Checkbox></Spec>
            <Spec label="Radio (opción grande)"><div className="flex flex-col gap-2"><Radio name="ds" value="a" checked onChange={() => {}}>3 a 5 años</Radio><Radio name="ds" value="b" checked={false} onChange={() => {}}>6 a 11 años</Radio></div></Spec>
            <Spec label="Área de texto · Puente"><textarea tabIndex={-1} rows={3} defaultValue="Hola, les escribo porque…" className={inputCls() + ' py-3'} /><p className="text-right text-sm text-ink-muted">5 / 120 palabras</p></Spec>
          </div>
        </Block>

        <Block id="ds-Tarjetas" title="Tarjetas de contenido, pasos y contacto">
          <div className="grid gap-6 lg:grid-cols-3">
            <Spec label="Tarjeta de contenido (etapa)">
              <div className="flex flex-col items-start gap-2 rounded-[var(--radius-card)] border border-sand-200 bg-surface p-4 shadow-soft"><Badge tone="petrol">Egreso y despedidas</Badge><span className="text-[16px] font-semibold text-ink">Mantener el contacto después</span><span className="inline-flex items-center gap-1 text-sm font-semibold text-petrol-700">Preguntar <ChevronRight className="size-4" /></span></div>
            </Spec>
            <Spec label="Tarjeta de contacto (dupla)"><DuplaMini /></Spec>
            <Spec label="Fila de canal"><ul className="flex flex-col gap-2"><ChannelRow c={NATIONAL_CHANNELS[0]} /><ChannelRow c={NATIONAL_CHANNELS[2]} /></ul></Spec>
          </div>
          <div className="mt-6 max-w-3xl @container"><Spec label="Tarjetas de pasos (máx. 6)"><StepCards steps={SCENARIOS.V01.steps!.slice(0, 4)} /></Spec></div>
        </Block>

        <Block id="ds-Chat" title="Mensajes del chat y citas" desc="Persona: burbuja petróleo a la derecha. Asistente: tarjeta blanca a la izquierda con nivel, citas y acciones.">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="@container flex flex-col gap-4 rounded-2xl bg-canvas p-4 ring-1 ring-sand-200">
              <UserMessage text={SCENARIOS.V12.question} />
              <AssistantMessage msg={convo('V12')[1]} />
              <Thinking />
            </div>
            <div className="flex flex-col gap-6">
              <Spec label="Cita · vigente / vigencia diferida"><div className="flex flex-wrap gap-2"><CitationChip id="obs-2026" /><CitationChip id="ley-21760" /></div></Spec>
              <Spec label="Entrada de mensaje"><div className="@container overflow-hidden rounded-2xl ring-1 ring-sand-200"><Composer /></div></Spec>
              <Spec label="Etiqueta de simulación"><div><DemoTag>Simulado</DemoTag></div></Spec>
            </div>
          </div>
        </Block>

        <Block id="ds-Semáforo" title="Alertas del semáforo y banners">
          <div className="grid gap-4 lg:grid-cols-2">
            <Alert level="verde">Respuesta basada en la bibliografía del Observatorio.</Alert>
            <Alert level="amarillo" title="Esto conviene conversarlo con tu dupla" action={<Button size="sm">Preparar mensaje para mi dupla</Button>}>¿Quieres que te prepare un mensaje para enviárselo?</Alert>
            <Alert level="rojo" title="Necesitas ayuda de una persona ahora" action={<Button size="sm" variant="help" icon={<Phone className="size-4" />}>Llamar al 131</Button>}>Lo que cuentas es importante. Estos canales pueden ayudarte.</Alert>
            <Alert level="info" title="Información">Tu dupla no ve tus conversaciones.</Alert>
            <Banner tone="success">Perfil guardado.</Banner>
            <Banner tone="warning">Sin conexión. Los canales siguen disponibles.</Banner>
            <Banner tone="error" onClose={() => {}}>No se pudo guardar. Inténtalo de nuevo.</Banner>
            <Banner tone="info">Sin cuenta, tu conversación no se guarda.</Banner>
          </div>
        </Block>

        <Block id="ds-Navegación" title="Navegación" desc="Barra superior (todas las áreas) · Navegación inferior móvil · Lateral escritorio · Barra lateral oscura del backoffice.">
          <div className="grid gap-6 lg:grid-cols-3">
            <Spec label="Barra superior">
              <div className="flex h-16 items-center gap-2 rounded-2xl border border-sand-200 bg-surface px-3"><BrandMark size={32} /><span className="font-semibold">Asistente FAE</span><span className="flex-1" /><HelpNowButton /></div>
            </Spec>
            <Spec label="Navegación inferior (familia)">
              <div className="flex rounded-2xl border border-sand-200 bg-surface">
                {[[Home, 'Inicio', true], [MessageCircle, 'Asistente'], [CalendarRange, 'Mi acogimiento'], [Users, 'Mi dupla']].map(([I, l, a]) => {
                  const Icon = I as typeof Home
                  return <div key={l as string} className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${a ? 'text-petrol-700' : 'text-ink-muted'}`}><span className={`flex h-7 w-12 items-center justify-center rounded-full ${a ? 'bg-petrol-50' : ''}`}><Icon className="size-5" /></span>{l as string}</div>
                })}
              </div>
            </Spec>
            <Spec label="Barra lateral backoffice">
              <div className="flex flex-col gap-0.5 rounded-2xl bg-petrol-800 p-3">
                {[['Inicio', true], ['Documentos'], ['Canales de derivación'], ['Cola de revisión']].map(([l, a]) => <div key={l as string} className={`flex min-h-11 items-center rounded-xl px-3 text-sm font-medium ${a ? 'bg-white/10 text-white' : 'text-petrol-100'}`}>{l as string}</div>)}
              </div>
            </Spec>
          </div>
        </Block>

        <Block id="ds-Superposiciones" title="Modales y paneles desplegables" desc="Hoja inferior en móvil; modal centrado desde 768 px. Foco atrapado, cierre con Escape y botón Cerrar de 44 px.">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="relative h-[360px] overflow-hidden rounded-2xl border border-sand-200 bg-canvas">
              <div className="absolute inset-0 bg-ink/40" />
              <div className="absolute inset-x-0 bottom-0 rounded-t-[22px] bg-surface shadow-raised">
                <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-sand-200" />
                <div className="flex items-center border-b border-sand-100 px-5 py-3"><p className="flex-1 text-[18px] font-semibold">Fuente de esta información</p><X className="size-5 text-ink-soft" /></div>
                <div className="px-5 py-4 text-sm text-ink-soft">Título, autor, año, extracto, vigencia y enlace.</div>
              </div>
            </div>
            <div className="relative flex h-[360px] items-center justify-center overflow-hidden rounded-2xl border border-sand-200 bg-canvas">
              <div className="absolute inset-0 bg-ink/40" />
              <div className="relative w-[80%] rounded-[22px] bg-surface shadow-raised">
                <div className="flex items-center border-b border-sand-100 px-5 py-3"><p className="flex-1 text-[18px] font-semibold">¿Borrar esta conversación?</p><X className="size-5 text-ink-soft" /></div>
                <div className="px-5 py-4 text-sm text-ink-soft">No se puede recuperar.</div>
                <div className="flex justify-end gap-2 border-t border-sand-100 px-5 py-3"><Button variant="ghost" size="sm">Cancelar</Button><Button variant="danger" size="sm">Borrar</Button></div>
              </div>
            </div>
          </div>
        </Block>

        <Block id="ds-Carga y vacíos" title="Indicadores de carga y estados vacíos">
          <div className="grid gap-6 md:grid-cols-3">
            <Spec label="Asistente pensando"><Thinking /></Spec>
            <Spec label="Spinner"><Spinner label="Calculando distancias en tu celular…" /></Spec>
            <Spec label="Skeleton"><div className="flex flex-col gap-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-1/2" /></div></Spec>
          </div>
          <Card className="mt-4"><EmptyState icon={<History className="size-6" />} title="No tienes conversaciones guardadas" action={<Button>Hacer una pregunta</Button>}>Aparecerán aquí durante 90 días.</EmptyState></Card>
        </Block>

        <Block id="ds-Datos" title="Tablas, filtros, paginación e indicadores de estado">
          <div className="mb-3 grid gap-2 md:grid-cols-[1fr_220px]">
            <div className="relative"><Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-muted" /><input tabIndex={-1} placeholder="Buscar por título…" className={inputCls() + ' pl-10'} /></div>
            <Select value="" onChange={() => {}} options={['CAT-01']} placeholder="Todas las categorías" />
          </div>
          <Table head={['Documento', 'Categoría', 'Estado']} caption="Ejemplo de tabla">
            <tr><td className="px-4 py-3 font-semibold">Familias de acogida: un país que se forma…</td><td className="px-4 py-3"><Badge tone="petrol">CAT-04</Badge></td><td className="px-4 py-3"><DocStatusPill s="procesado" /></td></tr>
            <tr><td className="px-4 py-3 font-semibold">Consideraciones para una transición respetuosa</td><td className="px-4 py-3"><Badge tone="petrol">CAT-03</Badge></td><td className="px-4 py-3"><DocStatusPill s="pendiente" /></td></tr>
          </Table>
          <div className="mt-3"><Pagination /></div>
          <div className="mt-4 flex flex-wrap gap-2"><DocStatusPill s="error" /><DocStatusPill s="retirado" /><InvitePill s="pendiente" /><InvitePill s="usado" /><InvitePill s="revocado" /><Badge tone="sage">Vigente</Badge><Badge tone="amber">Vig. diferida</Badge></div>
        </Block>

        <Block id="ds-Línea de tiempo" title="Línea de tiempo" desc="Mes actual destacado; etapas de referencia; sin colores de alerta ni cuenta regresiva. Horizontal ≥ 896 px.">
          <Card className="p-6">
            <ol className="flex flex-col gap-4 md:flex-row">
              {['Llegada al hogar', 'Convivencia y crianza', 'Preparación para la transición', 'Egreso', 'Post-egreso'].map((s, i) => (
                <li key={s} className="flex flex-1 items-center gap-3 md:flex-col md:text-center">
                  <span className={`flex size-9 items-center justify-center rounded-full border-2 text-sm font-bold ${i === 2 ? 'border-petrol-600 bg-petrol-600 text-white ring-4 ring-petrol-100' : i < 2 ? 'border-petrol-500 text-petrol-600' : 'border-sand-300 text-ink-muted'}`}>{i < 2 ? <Check className="size-4" /> : i + 1}</span>
                  <span className="text-sm font-semibold">{s}{i === 2 && <Badge tone="petrol" className="ml-2 md:mt-1 md:ml-0 md:flex md:w-fit md:mx-auto">Estás aquí · mes 13</Badge>}</span>
                </li>
              ))}
            </ol>
          </Card>
        </Block>
      </DocPage>
    </ProtoProvider>
  )
}
