import { useEffect, useState } from 'react'
import {
  Upload, Search, Filter, Pencil, Archive, RotateCcw, Plus, CheckCircle2, AlertTriangle, Clock, Loader2, FileText, Link2, Download, ShieldCheck,
  Lock, KeyRound, XCircle, Ban, Unlink, Eye, ImageIcon, Quote, Play, Users, Phone,
} from 'lucide-react'
import { Alert, Badge, Banner, Button, Card, Checkbox, DemoTag, EmptyState, Field, Pagination, Select, Table, cx, inputCls, Radio } from '../ds/ui'
import { CATEGORIES, type CatId, REGIONS } from '../data/content'
import { AUDIT, CHANNELS_ADMIN, DOCS, DUPLAS, EVAL, GAPS, INVITES, PARAMS, REVIEW_QUEUE, ROLE_LABEL, ROLE_USER, USERS, type Doc, type DocStatus, type InviteStatus, type Role } from '../data/admin'
import { useProto, type Screen } from './store'

export const ADMIN_NAV: { screen: Screen; label: string; roles: Role[]; id?: string }[] = [
  { screen: 'dashboard', label: 'Inicio', roles: ['dupla', 'curador', 'admin'], id: 'C2' },
  { screen: 'invitations', label: 'Mis invitaciones', roles: ['dupla'], id: 'C11' },
  { screen: 'dupla-contact', label: 'Contacto y horario', roles: ['dupla'], id: 'C12' },
  { screen: 'docs', label: 'Documentos', roles: ['curador'], id: 'C3' },
  { screen: 'channels', label: 'Canales de derivación', roles: ['curador'], id: 'C7' },
  { screen: 'review', label: 'Cola de revisión', roles: ['curador'], id: 'C8' },
  { screen: 'media', label: 'Infografías y testimonios', roles: ['curador'], id: 'C9' },
  { screen: 'duplas', label: 'Registro de duplas', roles: ['curador', 'admin'], id: 'C10' },
  { screen: 'gaps', label: 'Panel de brechas', roles: ['curador', 'admin'], id: 'C13' },
  { screen: 'users', label: 'Usuarios y roles', roles: ['admin'], id: 'C14' },
  { screen: 'params', label: 'Parámetros', roles: ['admin'], id: 'C15' },
  { screen: 'eval', label: 'Evaluación y técnico', roles: ['admin'], id: 'C16' },
  { screen: 'audit', label: 'Auditoría', roles: ['admin'], id: 'C17' },
]

export function allowed(screen: Screen, role: Role) {
  if (screen === 'doc-upload' || screen === 'doc-edit') return role === 'curador'
  const item = ADMIN_NAV.find((n) => n.screen === screen)
  return item ? item.roles.includes(role) : true
}

export function AdminScreens() {
  const { screen } = useProto()
  const map: Partial<Record<Screen, () => React.JSX.Element>> = {
    'admin-login': AdminLogin, 'admin-2fa': TwoFactor, dashboard: Dashboard, docs: Docs, 'doc-upload': DocUpload, 'doc-edit': DocEdit,
    channels: Channels, review: Review, media: Media, duplas: Duplas, invitations: Invitations, 'dupla-contact': DuplaContact,
    gaps: Gaps, users: UsersScreen, params: Params, eval: Evaluation, audit: Audit,
  }
  const C = map[screen] ?? Dashboard
  return <C />
}

function APage({ title, sub, id, action, children }: { title: string; sub?: string; id?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 py-5 @3xl:px-8 @3xl:py-7">
      <div className="mb-5 flex flex-col gap-3 @2xl:flex-row @2xl:items-end @2xl:justify-between">
        <div>
          {id && <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">{id}</p>}
          <h1 className="text-[24px] leading-tight font-semibold text-ink">{title}</h1>
          {sub && <p className="mt-1 text-[15px] text-ink-soft">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </div>
  )
}

export function DocStatusPill({ s }: { s: DocStatus }) {
  const m: Record<DocStatus, [string, React.ReactNode, 'sage' | 'amber' | 'alert' | 'neutral']> = {
    procesado: ['Procesado', <CheckCircle2 key="a" className="size-3" />, 'sage'],
    pendiente: ['Pendiente', <Clock key="b" className="size-3" />, 'amber'],
    error: ['Con error', <XCircle key="c" className="size-3" />, 'alert'],
    retirado: ['Retirado', <Archive key="d" className="size-3" />, 'neutral'],
  }
  const [l, i, t] = m[s]
  return <Badge tone={t} icon={i}>{l}</Badge>
}
function VigPill({ v }: { v: Doc['vigencia'] }) {
  return v === 'vigente' ? <Badge tone="outline">Vigente</Badge> : <Badge tone="amber">{v === 'diferida' ? 'Vig. diferida' : 'Derogada'}</Badge>
}
export function InvitePill({ s }: { s: InviteStatus }) {
  const t = { pendiente: 'amber', usado: 'sage', vencido: 'neutral', revocado: 'alert', desvinculado: 'outline' } as const
  return <Badge tone={t[s]}>{s[0].toUpperCase() + s.slice(1)}</Badge>
}

function Stat({ label, value, hint, tone = 'default' }: { label: string; value: string; hint?: string; tone?: 'default' | 'sage' | 'amber' | 'alert' }) {
  return (
    <Card className="p-4">
      <p className="text-sm text-ink-muted">{label}</p>
      <p className={cx('mt-1 text-[28px] leading-none font-semibold tabular-nums', tone === 'sage' ? 'text-sage-700' : tone === 'amber' ? 'text-amber-ink' : tone === 'alert' ? 'text-alert' : 'text-ink')}>{value}</p>
      {hint && <p className="mt-1.5 text-xs text-ink-muted">{hint}</p>}
    </Card>
  )
}

/* C1 — Acceso */
function AdminLogin() {
  const { go, set, role } = useProto()
  return (
    <div className="mx-auto w-full max-w-[460px] px-4 py-8 @3xl:py-14">
      <Card className="p-6">
        <Badge tone="neutral" icon={<Lock className="size-3" />}>Acceso administrativo</Badge>
        <h1 className="mt-3 text-[24px] font-semibold text-ink">Backoffice</h1>
        <p className="text-[15px] text-ink-soft">Para duplas, curadoras y administración técnica.</p>
        <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); go('admin-2fa') }}>
          <Field label="Correo">{(id) => <input id={id} defaultValue={USERS.find((u) => u.role === role)?.email} className={inputCls()} />}</Field>
          <Field label="Contraseña">{(id) => <input id={id} type="password" defaultValue="demo1234" className={inputCls()} />}</Field>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-ink">Rol de demostración</legend>
            <div className="flex flex-col gap-2">
              {(['dupla', 'curador', 'admin'] as Role[]).map((r) => <Radio key={r} name="role" value={r} checked={role === r} onChange={() => set({ role: r })}>{ROLE_LABEL[r]}</Radio>)}
            </div>
          </fieldset>
          <Button type="submit" size="lg" full>Continuar</Button>
        </form>
        <DemoTag>Selector de rol solo para el prototipo</DemoTag>
      </Card>
    </div>
  )
}
function TwoFactor() {
  const { go } = useProto()
  const [code, setCode] = useState('482915')
  return (
    <div className="mx-auto w-full max-w-[460px] px-4 py-8 @3xl:py-14">
      <Card className="p-6">
        <KeyRound className="size-8 text-petrol-600" aria-hidden />
        <h1 className="mt-3 text-[22px] font-semibold text-ink">Verificación en dos pasos</h1>
        <p className="text-[15px] text-ink-soft">Ingresa el código de 6 dígitos de tu app de autenticación. Obligatorio para todos los roles del backoffice.</p>
        <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); go('dashboard') }}>
          <Field label="Código">{(id) => <input id={id} inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} className={inputCls() + ' text-center font-mono text-xl tracking-[0.4em]'} maxLength={6} />}</Field>
          <Button type="submit" size="lg" full disabled={code.length !== 6}>Verificar</Button>
          <Button variant="ghost" onClick={() => go('admin-login')}>Volver</Button>
        </form>
        <p className="mt-3 text-xs text-ink-muted">La sesión se cierra tras 30 minutos de inactividad.</p>
      </Card>
    </div>
  )
}

/* C2 — Panel por rol */
function Dashboard() {
  const { role, go, open } = useProto()
  if (role === 'dupla')
    return (
      <APage id="C2 · Dupla" title={`Hola, ${ROLE_USER.dupla.name}`} sub="Invita a tus familias y mantén tu contacto al día." action={<Button icon={<Plus className="size-4" />} onClick={() => { go('invitations'); open({ type: 'new-invite' }) }}>Nueva invitación</Button>}>
        <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
          <Stat label="Familias asociadas" value="15" />
          <Stat label="Invitaciones pendientes" value="1" tone="amber" />
          <Stat label="Usadas" value="1" tone="sage" />
          <Stat label="Vencidas o revocadas" value="2" />
        </div>
        <div className="grid gap-3 @4xl:grid-cols-2">
          <Card className="p-5">
            <p className="font-semibold text-ink">Tu contacto visible para las familias</p>
            <p className="mt-1 text-sm text-ink-soft">Actualizado el 12 nov 2026 · Lun a vie · 9:00 a 17:30</p>
            <Button className="mt-3" variant="secondary" size="sm" onClick={() => go('dupla-contact')}>Editar contacto y horario</Button>
          </Card>
          <Card className="p-5">
            <p className="flex items-center gap-2 font-semibold text-ink"><Eye className="size-5 text-sage-600" /> Privacidad de tus familias</p>
            <p className="mt-1 text-sm text-ink-soft">Ves el estado de cada enlace, pero nunca el correo, perfil ni las conversaciones de la familia.</p>
          </Card>
        </div>
      </APage>
    )
  if (role === 'curador')
    return (
      <APage id="C2 · Curadora" title={`Hola, ${ROLE_USER.curador.name}`} sub="Estado del contenido y lo que necesitan las familias." action={<Button icon={<Upload className="size-4" />} onClick={() => go('doc-upload')}>Cargar documento</Button>}>
        <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
          <Stat label="Documentos activos" value="4" hint="1 con vigencia diferida" />
          <Stat label="En proceso" value="1" tone="amber" />
          <Stat label="Con error" value="1" tone="alert" hint="Requiere OCR" />
          <Stat label="Por revisar" value="3" hint="Calificadas como no útiles" />
        </div>
        <div className="grid gap-3 @4xl:grid-cols-2">
          <Card className="p-5">
            <p className="font-semibold text-ink">Preguntas sin respuesta más frecuentes</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {GAPS.unanswered.slice(0, 3).map((u) => <li key={u.topic} className="flex justify-between gap-2"><span className="text-ink">{u.topic}</span><span className="tabular-nums text-ink-muted">{u.n}</span></li>)}
            </ul>
            <Button className="mt-3" size="sm" variant="secondary" onClick={() => go('gaps')}>Ver panel de brechas</Button>
          </Card>
          <Card className="p-5">
            <p className="font-semibold text-ink">Canales de derivación</p>
            <p className="mt-1 text-sm text-ink-soft">2 validados · <span className="font-semibold text-amber-ink">3 por validar</span> antes de publicar.</p>
            <Button className="mt-3" size="sm" variant="secondary" onClick={() => go('channels')}>Revisar canales</Button>
          </Card>
        </div>
      </APage>
    )
  return (
    <APage id="C2 · Administración técnica" title="Estado del sistema" sub="Disponibilidad, calidad y seguridad.">
      <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
        <Stat label="Disponibilidad (mes)" value={EVAL.uptime} tone="sage" hint="Meta ≥ 99 %" />
        <Stat label="Inicio de respuesta p95" value={EVAL.latency} hint="Meta < 3 s" />
        <Stat label="Casos rojo bien derivados" value="100 %" tone="sage" hint="9 de 9 · bloqueante" />
        <Stat label="Gasto mensual" value={`${EVAL.spend} %`} tone={EVAL.spend >= 80 ? 'alert' : 'default'} hint="del límite · alerta al 80 %" />
      </div>
      <Card className="p-5">
        <p className="mb-3 font-semibold text-ink">Últimos cambios auditados</p>
        <ul className="flex flex-col gap-2 text-sm">{AUDIT.slice(0, 3).map((a) => <li key={a.when} className="flex flex-wrap gap-x-2"><span className="text-ink-muted tabular-nums">{a.when}</span><span className="text-ink">{a.who}</span><span className="text-ink-soft">{a.action}: {a.object}</span></li>)}</ul>
      </Card>
    </APage>
  )
}

/* C3 — Documentos */
function Docs() {
  const { go, open } = useProto()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [status, setStatus] = useState('')
  const list = DOCS.filter((d) => (!q || d.title.toLowerCase().includes(q.toLowerCase())) && (!cat || d.cat === cat.slice(0, 6)) && (!status || d.status === status))
  return (
    <APage id="C3 · HU-36 a HU-38" title="Documentos del corpus" sub="Bibliografía que el asistente puede usar para responder." action={<Button icon={<Upload className="size-4" />} onClick={() => go('doc-upload')}>Cargar documento</Button>}>
      <div className="grid gap-2 @3xl:grid-cols-[1fr_220px_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-muted" aria-hidden />
          <label htmlFor="doc-q" className="sr-only">Buscar documento</label>
          <input id="doc-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por título…" className={inputCls() + ' pl-10'} />
        </div>
        <Select value={cat} onChange={setCat} options={Object.entries(CATEGORIES).map(([k, v]) => `${k} ${v.name}`)} placeholder="Todas las categorías" />
        <Select value={status} onChange={setStatus} options={['procesado', 'pendiente', 'error', 'retirado']} placeholder="Todos los estados" />
      </div>
      {list.length === 0 ? (
        <Card><EmptyState icon={<Search className="size-6" />} title="Sin resultados" action={<Button variant="secondary" onClick={() => { setQ(''); setCat(''); setStatus('') }}>Limpiar filtros</Button>}>No hay documentos que coincidan con la búsqueda.</EmptyState></Card>
      ) : (
        <>
          <div className="hidden @3xl:block">
            <Table head={['Documento', 'Categoría', 'Prioridad', 'Vigencia', 'Estado', '']} caption="Documentos del corpus">
              {list.map((d) => (
                <tr key={d.id} className="align-top hover:bg-sand-50/60">
                  <td className="px-4 py-3"><p className="font-semibold text-ink">{d.title}</p><p className="text-xs text-ink-muted">{d.authors}{d.year ? ` · ${d.year}` : ''} · v{d.version} · {d.ingest}</p>{d.error && <p className="mt-1 text-xs text-alert">{d.error}</p>}</td>
                  <td className="px-4 py-3"><Badge tone="petrol">{d.cat}</Badge></td>
                  <td className="px-4 py-3 tabular-nums">{d.priority}</td>
                  <td className="px-4 py-3"><VigPill v={d.vigencia} /></td>
                  <td className="px-4 py-3"><DocStatusPill s={d.status} /></td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {d.status === 'retirado' ? <Button size="sm" variant="ghost" icon={<RotateCcw className="size-4" />}>Restaurar</Button> : (
                      <>
                        <Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} onClick={() => go('doc-edit')} aria-label={`Editar ${d.title}`} />
                        <Button size="sm" variant="ghost" icon={<Archive className="size-4" />} onClick={() => open({ type: 'confirm-retire', docId: d.id })} aria-label={`Retirar ${d.title}`} />
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          </div>
          <ul className="flex flex-col gap-2 @3xl:hidden">
            {list.map((d) => (
              <li key={d.id}>
                <Card className="p-4">
                  <div className="flex flex-wrap gap-1.5"><DocStatusPill s={d.status} /><Badge tone="petrol">{d.cat}</Badge><VigPill v={d.vigencia} /></div>
                  <p className="mt-2 text-[15px] font-semibold text-ink">{d.title}</p>
                  <p className="text-xs text-ink-muted">{d.authors} · prioridad {d.priority}</p>
                  {d.error && <p className="mt-1 text-xs text-alert">{d.error}</p>}
                  <div className="mt-2 flex gap-2"><Button size="sm" variant="secondary" onClick={() => go('doc-edit')}>Editar</Button>{d.status !== 'retirado' && <Button size="sm" variant="ghost" onClick={() => open({ type: 'confirm-retire', docId: d.id })}>Retirar</Button>}</div>
                </Card>
              </li>
            ))}
          </ul>
          <Pagination />
        </>
      )}
    </APage>
  )
}

/* C4 — Carga con metadatos */
function DocUpload() {
  const { go } = useProto()
  const [f, setF] = useState({ file: '', title: '', authors: '', year: '', country: 'Chile', type: '', cat: '', priority: '', vigencia: 'vigente', license: '' })
  const [tried, setTried] = useState(false)
  const [phase, setPhase] = useState<'form' | 'pendiente' | 'procesado'>('form')
  const required: (keyof typeof f)[] = ['file', 'title', 'authors', 'year', 'type', 'cat', 'priority', 'license']
  const labels: Record<string, string> = { file: 'Archivo o URL', title: 'Título', authors: 'Autores', year: 'Año', type: 'Tipo de fuente', cat: 'Categoría', priority: 'Prioridad', license: 'Licencia' }
  const missing = required.filter((k) => !f[k])
  useEffect(() => {
    if (phase !== 'pendiente') return
    const t = setTimeout(() => setPhase('procesado'), 2500)
    return () => clearTimeout(t)
  }, [phase])
  const up = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v })
  const err = (k: keyof typeof f) => (tried && !f[k] ? 'Campo obligatorio' : undefined)
  if (phase !== 'form')
    return (
      <APage id="C4 · HU-36" title="Estado de procesamiento">
        <Card className="p-5">
          <div className="flex items-start gap-3">
            {phase === 'pendiente' ? <Loader2 className="size-6 animate-spin text-amber-ink" aria-hidden /> : <CheckCircle2 className="size-6 text-sage-600" aria-hidden />}
            <div className="flex-1">
              <p className="text-[16px] font-semibold text-ink">{f.title || 'Documento'}</p>
              <p className="text-sm text-ink-soft">{phase === 'pendiente' ? 'En cola de ingesta: extrayendo texto y dividiendo en fragmentos…' : 'Procesado: 52 fragmentos listos. El asistente ya puede usarlo.'}</p>
              <div className="mt-3"><DocStatusPill s={phase} /></div>
            </div>
          </div>
          <ol className="mt-5 grid gap-2 text-sm @3xl:grid-cols-4">
            {['Metadatos validados', 'En cola de ingesta', 'Fragmentado', 'Disponible'].map((s, i) => {
              const done = phase === 'procesado' || i < 2
              return <li key={s} className={cx('flex items-center gap-2 rounded-xl border p-3', done ? 'border-sage-100 bg-sage-50 text-sage-700' : 'border-sand-200 text-ink-muted')}>{done ? <CheckCircle2 className="size-4" /> : <Clock className="size-4" />}{s}</li>
            })}
          </ol>
        </Card>
        <div className="flex gap-2"><Button onClick={() => go('docs')}>Volver a documentos</Button><Button variant="secondary" onClick={() => go('doc-edit')}>Editar metadatos</Button></div>
        <DemoTag>Procesamiento simulado</DemoTag>
      </APage>
    )
  return (
    <APage id="C4 · HU-36" title="Cargar documento" sub="PDF, DOCX o URL pública. Todos los metadatos marcados son obligatorios (COR-06).">
      {tried && missing.length > 0 && (
        <Banner tone="error">No se puede cargar todavía. Falta: {missing.map((m) => labels[m]).join(', ')}.</Banner>
      )}
      <Card className="p-5">
        <button type="button" onClick={() => up('file')('familias-acogida-capitulo-v.pdf')} className={cx('flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center', err('file') ? 'border-alert bg-alert-soft' : f.file ? 'border-sage-500 bg-sage-50' : 'border-sand-300 hover:bg-sand-50')}>
          {f.file ? <FileText className="size-8 text-sage-600" /> : <Upload className="size-8 text-ink-muted" />}
          <span className="text-[15px] font-semibold text-ink">{f.file || 'Arrastra un archivo o haz clic para elegirlo'}</span>
          <span className="text-sm text-ink-muted">{f.file ? 'Archivo seleccionado (simulado)' : 'PDF o DOCX · o pega una URL abajo'}</span>
        </button>
        <div className="mt-5 grid gap-4 @3xl:grid-cols-2">
          <div className="@3xl:col-span-2"><Field label="Título" error={err('title')}>{(id, d) => <input id={id} aria-describedby={d} value={f.title} onChange={(e) => up('title')(e.target.value)} className={inputCls(!!err('title'))} />}</Field></div>
          <Field label="Autores" hint="Separados por punto y coma" error={err('authors')}>{(id, d) => <input id={id} aria-describedby={d} value={f.authors} onChange={(e) => up('authors')(e.target.value)} className={inputCls(!!err('authors'))} />}</Field>
          <Field label="Año" error={err('year')}>{(id, d) => <input id={id} aria-describedby={d} inputMode="numeric" value={f.year} onChange={(e) => up('year')(e.target.value)} className={inputCls(!!err('year'))} />}</Field>
          <Field label="País">{(id) => <input id={id} value={f.country} onChange={(e) => up('country')(e.target.value)} className={inputCls()} />}</Field>
          <Field label="Tipo de fuente" error={err('type')}>{(id, d) => <Select id={id} describedBy={d} error={!!err('type')} value={f.type} onChange={up('type')} options={['observatorio', 'normativa', 'orientacion_tecnica', 'investigacion_nacional', 'iberoamericana', 'internacional', 'guia_practica']} placeholder="Selecciona" />}</Field>
          <Field label="Categoría" error={err('cat')}>{(id, d) => <Select id={id} describedBy={d} error={!!err('cat')} value={f.cat} onChange={up('cat')} options={Object.entries(CATEGORIES).map(([k, v]) => `${k} ${v.name}`)} placeholder="Selecciona" />}</Field>
          <Field label="Prioridad" hint="1 Observatorio/USS · 5 internacional" error={err('priority')}>{(id, d) => <Select id={id} describedBy={d} error={!!err('priority')} value={f.priority} onChange={up('priority')} options={['1', '2', '3', '4', '5']} placeholder="Selecciona" />}</Field>
          <Field label="Vigencia">{(id) => <Select id={id} value={f.vigencia} onChange={up('vigencia')} options={['vigente', 'diferida', 'derogada']} />}</Field>
          <Field label="Licencia" error={err('license')}>{(id, d) => <Select id={id} describedBy={d} error={!!err('license')} value={f.license} onChange={up('license')} options={['Pública', 'Autorizada por autor', 'Otra']} placeholder="Selecciona" />}</Field>
        </div>
      </Card>
      <div className="flex flex-col-reverse gap-2 @md:flex-row @md:justify-end">
        <Button variant="ghost" onClick={() => go('docs')}>Cancelar</Button>
        <Button variant="secondary" onClick={() => setF({ file: 'familias-acogida-capitulo-v.pdf', title: 'Consideraciones generales para una transición respetuosa', authors: 'Observatorio de Familias de Acogida USS', year: '2026', country: 'Chile', type: 'observatorio', cat: 'CAT-03 Transiciones y adopción', priority: '1', vigencia: 'vigente', license: 'Autorizada por autor' })}>Completar con datos demo</Button>
        <Button icon={<Upload className="size-4" />} onClick={() => { setTried(true); if (!missing.length) setPhase('pendiente') }}>Cargar a la cola de ingesta</Button>
      </div>
    </APage>
  )
}

/* C5/C6 — Edición, retiro y reemplazo */
function DocEdit() {
  const { go, open, notify } = useProto()
  const d = DOCS[3]
  const [cat, setCat] = useState(`${d.cat} ${CATEGORIES[d.cat].name}`)
  const [prio, setPrio] = useState(String(d.priority))
  const [vig, setVig] = useState<string>(d.vigencia)
  const [note, setNote] = useState('Vigencia diferida hasta la publicación de su reglamento.')
  return (
    <APage id="C5 · C6 · HU-37 · HU-38" title={d.title} sub={`${d.authors} · ${d.year} · ${d.fragments} fragmentos · v${d.version}`} action={<Button variant="ghost" onClick={() => go('docs')}>Volver</Button>}>
      <div className="grid gap-5 @4xl:grid-cols-[1fr_340px]">
        <Card className="p-5">
          <h2 className="mb-4 text-[17px] font-semibold text-ink">Categoría, prioridad y vigencia</h2>
          <div className="grid gap-4 @3xl:grid-cols-2">
            <Field label="Categoría">{(id) => <Select id={id} value={cat} onChange={setCat} options={Object.entries(CATEGORIES).map(([k, v]) => `${k} ${v.name}`)} />}</Field>
            <Field label="Prioridad">{(id) => <Select id={id} value={prio} onChange={setPrio} options={['1', '2', '3', '4', '5']} />}</Field>
            <Field label="Vigencia">{(id) => <Select id={id} value={vig} onChange={setVig} options={['vigente', 'diferida', 'derogada']} />}</Field>
            <Field label="Nota de vigencia" hint="Se muestra a las familias junto a la cita.">{(id, dd) => <input id={id} aria-describedby={dd} value={note} onChange={(e) => setNote(e.target.value)} className={inputCls()} />}</Field>
          </div>
          <p className="mt-4 text-sm text-ink-muted">Los cambios se aplican a todos los fragmentos sin volver a procesar el documento y quedan en la auditoría.</p>
          <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => go('docs')}>Cancelar</Button><Button onClick={() => notify('Cambios guardados y registrados en auditoría.')}>Guardar cambios</Button></div>
        </Card>
        <div className="flex flex-col gap-3">
          <Card className="p-5">
            <h2 className="text-[16px] font-semibold text-ink">Reemplazar por versión nueva</h2>
            <p className="mt-1 text-sm text-ink-soft">Al terminar su procesamiento, la versión anterior se retira automáticamente.</p>
            <Button className="mt-3" variant="secondary" size="sm" icon={<Upload className="size-4" />} onClick={() => notify('Versión 2 en cola de ingesta (simulado).')}>Subir versión nueva</Button>
          </Card>
          <Card className="border-alert-line p-5">
            <h2 className="text-[16px] font-semibold text-ink">Retirar documento</h2>
            <p className="mt-1 text-sm text-ink-soft">Deja de usarse de inmediato. Se puede restaurar desde el historial.</p>
            <Button className="mt-3" variant="danger" size="sm" icon={<Archive className="size-4" />} onClick={() => open({ type: 'confirm-retire', docId: d.id })}>Retirar</Button>
          </Card>
          <Card className="p-5">
            <h2 className="text-[16px] font-semibold text-ink">Historial</h2>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm text-ink-soft"><li>18 nov · Vigencia → diferida</li><li>04 nov · Procesado (v1)</li></ul>
          </Card>
        </div>
      </div>
    </APage>
  )
}

/* C7 — Canales de derivación */
function Channels() {
  const { notify } = useProto()
  const [editing, setEditing] = useState<string | null>('c3')
  const c = CHANNELS_ADMIN.find((x) => x.id === editing)
  return (
    <APage id="C7 · HU-39" title="Canales de derivación" sub="Los teléfonos y canales que ven las familias. Nunca los genera el asistente." action={<Button icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>Nuevo canal</Button>}>
      <Alert level="amarillo" title="3 canales por validar">Valida con el Observatorio antes de publicarlos (supuesto S-06). Mientras tanto se muestran como "[Canal por validar]" y sin botón de llamada activo.</Alert>
      <div className="grid gap-5 @5xl:grid-cols-[1fr_360px]">
        <Table head={['Canal', 'Nivel', 'Región', 'Estado', '']} caption="Canales">
          {CHANNELS_ADMIN.map((ch) => (
            <tr key={ch.id} className={cx(editing === ch.id && 'bg-petrol-50/50')}>
              <td className="px-4 py-3"><p className="font-semibold text-ink">{ch.name}</p><p className="text-xs text-ink-muted tabular-nums">{ch.number} · {ch.hours}</p></td>
              <td className="px-4 py-3"><Badge tone={ch.level.startsWith('Rojo') ? 'alert' : 'amber'}>{ch.level}</Badge></td>
              <td className="px-4 py-3">{ch.region}</td>
              <td className="px-4 py-3">{ch.validated ? <Badge tone="sage">Validado</Badge> : <Badge tone="amber">Por validar</Badge>}</td>
              <td className="px-4 py-3 text-right"><Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} onClick={() => setEditing(ch.id)} aria-label={`Editar ${ch.name}`} /></td>
            </tr>
          ))}
        </Table>
        {editing && (
          <Card className="p-5">
            <h2 className="mb-4 text-[17px] font-semibold text-ink">{editing === 'new' ? 'Nuevo canal' : 'Editar canal'}</h2>
            <div className="flex flex-col gap-3">
              <Field label="Nombre">{(id) => <input id={id} defaultValue={c?.name} className={inputCls()} />}</Field>
              <Field label="Número o enlace">{(id) => <input id={id} defaultValue={c?.number} className={inputCls()} />}</Field>
              <Field label="Horario">{(id) => <input id={id} defaultValue={c?.hours} className={inputCls()} />}</Field>
              <Field label="Nivel del semáforo">{(id) => <Select id={id} value={c?.level ?? 'Rojo · denuncia'} onChange={() => {}} options={['Rojo · vital', 'Rojo · denuncia', 'Rojo · salud mental', 'Amarillo']} />}</Field>
              <Field label="Región" optional>{(id) => <Select id={id} value={c?.region ?? 'Nacional'} onChange={() => {}} options={['Nacional', ...REGIONS]} />}</Field>
              <Checkbox checked={!!c?.validated} onChange={() => {}}>Validado por el Observatorio</Checkbox>
              <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button><Button onClick={() => { setEditing(null); notify('Canal guardado y registrado en auditoría.') }}>Guardar</Button></div>
            </div>
          </Card>
        )}
      </div>
    </APage>
  )
}

/* C8 — Cola de revisión */
function Review() {
  const { notify } = useProto()
  const [done, setDone] = useState<string[]>([])
  const [action, setAction] = useState<Record<string, string>>({})
  const pending = REVIEW_QUEUE.filter((r) => !done.includes(r.id))
  return (
    <APage id="C8 · HU-40" title="Respuestas calificadas como no útiles" sub="Ves la pregunta con datos personales removidos, nunca la conversación ni quién preguntó.">
      {pending.length === 0 ? (
        <Card><EmptyState icon={<CheckCircle2 className="size-6" />} title="Cola al día">No hay respuestas pendientes de revisión.</EmptyState></Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {pending.map((r) => (
            <li key={r.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-center gap-2"><Badge tone="petrol">{r.cat}</Badge><Badge tone="outline">Motivo: {r.reason}</Badge><span className="text-xs text-ink-muted">{r.date}</span></div>
                <p className="mt-3 text-[16px] font-semibold text-ink">"{r.q}"</p>
                <p className="mt-1 text-sm text-ink-soft">Fuentes usadas: {r.sources.join(', ')} · <button type="button" className="font-semibold text-petrol-700 underline">Ver respuesta entregada</button></p>
                <div className="mt-4 flex flex-col gap-2 @3xl:flex-row @3xl:items-end">
                  <div className="flex-1"><Field label="Acción">{(id) => <Select id={id} value={action[r.id] ?? ''} onChange={(v) => setAction({ ...action, [r.id]: v })} options={['Corregir corpus', 'Ajustar canal', 'Sin acción']} placeholder="Selecciona una acción" />}</Field></div>
                  <Button disabled={!action[r.id]} onClick={() => { setDone([...done, r.id]); notify('Marcada como revisada.') }}>Marcar como revisada</Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </APage>
  )
}

/* C9 — Infografías y testimonios */
function Media() {
  const { notify } = useProto()
  const [confirm, setConfirm] = useState(false)
  return (
    <APage id="C9 · HU-41" title="Infografías y testimonios" action={<Button icon={<Plus className="size-4" />}>Nueva infografía</Button>}>
      <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-3">
        {['Pasos ante una pataleta', 'Cómo preparar una despedida', 'Señales de agotamiento'].map((t, i) => (
          <Card key={t} className="overflow-hidden">
            <div className="flex aspect-[16/9] items-center justify-center bg-sage-50 text-sage-600"><ImageIcon className="size-8" aria-hidden /></div>
            <div className="p-4">
              <p className="font-semibold text-ink">{t}</p>
              <p className="text-xs text-ink-muted">Texto alternativo: {i === 2 ? <span className="font-semibold text-alert">falta</span> : 'completo'} · {(['CAT-04', 'CAT-03', 'CAT-02'] as CatId[])[i]}</p>
              <div className="mt-2">{i === 2 ? <Badge tone="amber">Borrador</Badge> : <Badge tone="sage">Publicada</Badge>}</div>
            </div>
          </Card>
        ))}
      </div>
      <Card className="p-5">
        <h2 className="flex items-center gap-2 text-[17px] font-semibold text-ink"><Quote className="size-5 text-sage-600" /> Publicar testimonio</h2>
        <div className="mt-3 flex flex-col gap-3">
          <Field label="Testimonio">{(id) => <textarea id={id} rows={3} className={inputCls() + ' py-3'} defaultValue="[Texto del testimonio autorizado]" />}</Field>
          <Field label="Firma visible" hint="Ej.: Familia externa · Región de Los Lagos">{(id, d) => <input id={id} aria-describedby={d} className={inputCls()} />}</Field>
          <Checkbox checked={confirm} onChange={setConfirm}>Confirmo que tengo la autorización del autor y que el texto no contiene datos que identifiquen a ningún NNA.</Checkbox>
          <div className="flex justify-end"><Button disabled={!confirm} onClick={() => notify('Testimonio publicado.')}>Publicar</Button></div>
        </div>
      </Card>
    </APage>
  )
}

/* C10 — Registro de duplas */
function Duplas() {
  const { notify } = useProto()
  const [form, setForm] = useState(false)
  return (
    <APage id="C10 · HU-42" title="Registro de duplas" sub="Cada integrante recibe un correo para activar su usuario." action={<Button icon={<Plus className="size-4" />} onClick={() => setForm(true)}>Registrar dupla</Button>}>
      {form && (
        <Card className="p-5">
          <h2 className="mb-4 text-[17px] font-semibold text-ink">Nueva dupla</h2>
          <div className="grid gap-4 @3xl:grid-cols-2">
            <Field label="Programa FAE">{(id) => <input id={id} className={inputCls()} />}</Field>
            <Field label="Región">{(id) => <Select id={id} value="" onChange={() => {}} options={REGIONS} placeholder="Selecciona" />}</Field>
            <Field label="Integrante 1 · nombre de pila y rol">{(id) => <input id={id} className={inputCls()} placeholder="Ej.: Daniela, psicóloga" />}</Field>
            <Field label="Correo integrante 1">{(id) => <input id={id} type="email" className={inputCls()} />}</Field>
            <Field label="Integrante 2 · nombre de pila y rol">{(id) => <input id={id} className={inputCls()} placeholder="Ej.: Felipe, trabajador social" />}</Field>
            <Field label="Correo integrante 2">{(id) => <input id={id} type="email" className={inputCls()} />}</Field>
          </div>
          <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setForm(false)}>Cancelar</Button><Button onClick={() => { setForm(false); notify('Dupla registrada. Se enviaron correos de activación (simulado).') }}>Registrar y enviar activación</Button></div>
        </Card>
      )}
      <Table head={['Programa', 'Región', 'Integrantes', 'Familias', 'Estado', '']} caption="Duplas">
        {DUPLAS.map((d) => (
          <tr key={d.id}>
            <td className="px-4 py-3 font-semibold text-ink">{d.program}</td>
            <td className="px-4 py-3">{d.region}</td>
            <td className="px-4 py-3 text-ink-soft">{d.members}</td>
            <td className="px-4 py-3 tabular-nums">{d.families}</td>
            <td className="px-4 py-3">{d.status === 'activa' ? <Badge tone="sage">Activa</Badge> : d.status === 'pendiente' ? <Badge tone="amber">Activación pendiente</Badge> : <Badge tone="neutral">De baja</Badge>}</td>
            <td className="px-4 py-3 text-right"><Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} aria-label="Editar" /></td>
          </tr>
        ))}
      </Table>
      <p className="text-sm text-ink-muted">Al dar de baja una dupla, sus familias conservan su cuenta y ven los canales generales hasta recibir un nuevo enlace.</p>
    </APage>
  )
}

/* C11 — Invitaciones */
function Invitations() {
  const { open, notify } = useProto()
  const [items, setItems] = useState(INVITES)
  const setStatus = (id: string, s: InviteStatus, msg: string) => { setItems(items.map((i) => (i.id === id ? { ...i, status: s } : i))); notify(msg) }
  return (
    <APage id="C11 · HU-44 · HU-45" title="Mis invitaciones" sub="Enlaces de un solo uso para que tus familias activen su cuenta." action={<Button icon={<Plus className="size-4" />} onClick={() => open({ type: 'new-invite' })}>Nueva invitación</Button>}>
      <Banner tone="info" icon={<ShieldCheck className="size-5" />}>Solo ves el estado del enlace. Nunca el correo, el perfil ni las conversaciones de la familia.</Banner>
      <ul className="flex flex-col gap-2">
        {items.map((i) => (
          <li key={i.id}>
            <Card className="flex flex-col gap-3 p-4 @2xl:flex-row @2xl:items-center">
              <div className="flex flex-1 items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-sand-100 text-ink-soft"><Link2 className="size-5" aria-hidden /></span>
                <div><p className="font-semibold text-ink">{i.label}</p><p className="text-xs text-ink-muted">Creada {i.created} · vence {i.expires}</p></div>
              </div>
              <InvitePill s={i.status} />
              <div className="flex gap-2">
                {i.status === 'pendiente' && <Button size="sm" variant="danger" icon={<Ban className="size-4" />} onClick={() => setStatus(i.id, 'revocado', 'Enlace revocado: dejó de funcionar.')}>Revocar</Button>}
                {i.status === 'usado' && <Button size="sm" variant="secondary" icon={<Unlink className="size-4" />} onClick={() => setStatus(i.id, 'desvinculado', 'Familia desvinculada. Conserva su cuenta.')}>Desvincular</Button>}
                {(i.status === 'vencido' || i.status === 'revocado') && <Button size="sm" variant="ghost" onClick={() => open({ type: 'new-invite' })}>Crear otra</Button>}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </APage>
  )
}

/* C12 — Contacto y horario de la dupla */
function DuplaContact() {
  const { notify } = useProto()
  const [pub, setPub] = useState({ phone: true, email: true, hours: true })
  return (
    <APage id="C12 · HU-43" title="Contacto y horario" sub="Lo que ven todas las familias asociadas a tu dupla.">
      <div className="grid gap-5 @4xl:grid-cols-[1fr_340px]">
        <Card className="p-5">
          <div className="grid gap-4 @3xl:grid-cols-2">
            <Field label="Integrante 1">{(id) => <input id={id} defaultValue="Daniela · Psicóloga" className={inputCls()} />}</Field>
            <Field label="Integrante 2">{(id) => <input id={id} defaultValue="Felipe · Trabajador social" className={inputCls()} />}</Field>
            <Field label="Teléfono o WhatsApp">{(id) => <input id={id} defaultValue="+56 9 0000 0000" className={inputCls()} />}</Field>
            <Field label="Correo">{(id) => <input id={id} defaultValue="dupla.antofagasta@demo.cl" className={inputCls()} />}</Field>
            <Field label="Horario de atención">{(id) => <input id={id} defaultValue="Lunes a viernes · 9:00 a 17:30" className={inputCls()} />}</Field>
            <Field label="Contacto de emergencia fuera de horario" optional>{(id) => <input id={id} placeholder="[Por definir con el programa]" className={inputCls()} />}</Field>
          </div>
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-semibold text-ink">Visible en el buscador público por región</legend>
            <div className="flex flex-col gap-1">
              <Checkbox checked={pub.phone} onChange={(v) => setPub({ ...pub, phone: v })}>Teléfono del programa</Checkbox>
              <Checkbox checked={pub.email} onChange={(v) => setPub({ ...pub, email: v })}>Correo del programa</Checkbox>
              <Checkbox checked={pub.hours} onChange={(v) => setPub({ ...pub, hours: v })}>Horario</Checkbox>
            </div>
          </fieldset>
          <div className="mt-4 flex justify-end"><Button onClick={() => notify('Contacto actualizado para todas tus familias.')}>Guardar</Button></div>
        </Card>
        <Card className="h-fit p-5">
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Vista previa · así lo ve la familia</p>
          <p className="mt-2 font-semibold text-ink">Daniela y Felipe</p>
          <p className="text-sm text-ink-soft">[Demo] Programa FAE Antofagasta Norte</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-ink"><Phone className="size-4 text-petrol-600" /> +56 9 0000 0000</p>
          <p className="flex items-center gap-2 text-sm text-ink"><Clock className="size-4 text-petrol-600" /> Lunes a viernes · 9:00 a 17:30</p>
        </Card>
      </div>
    </APage>
  )
}

function Bar({ label, value, max, suffix = '' }: { label: string; value: number; max: number; suffix?: string }) {
  return (
    <div>
      <div className="flex justify-between gap-2 text-sm"><span className="text-ink">{label}</span><span className="tabular-nums text-ink-muted">{value}{suffix}</span></div>
      <div className="mt-1 h-2.5 rounded-full bg-sand-100"><div className="h-full rounded-full bg-petrol-500" style={{ width: `${(value / max) * 100}%` }} /></div>
    </div>
  )
}

/* C13 — Panel de brechas */
function Gaps() {
  const { notify } = useProto()
  const max = Math.max(...GAPS.byCat.map((c) => c.n))
  const wmax = Math.max(...GAPS.weeks)
  return (
    <APage id="C13 · HU-51 a HU-53" title="Panel de brechas" sub="Datos agregados y anónimos. Ningún grupo con menos de 5 consultas se muestra por separado." action={<div className="flex gap-2"><Select value="Últimas 8 semanas" onChange={() => {}} options={['Últimas 8 semanas', 'Último trimestre']} /><Button variant="secondary" icon={<Download className="size-4" />} onClick={() => notify('CSV agregado descargado (simulado).')}>Exportar CSV</Button></div>}>
      <div className="grid gap-3 @4xl:grid-cols-3">
        <Card className="p-5 @4xl:col-span-2">
          <p className="mb-4 font-semibold text-ink">Consultas por categoría</p>
          <div className="flex flex-col gap-3">{GAPS.byCat.map((c) => <Bar key={c.cat} label={`${c.cat} · ${CATEGORIES[c.cat].name}`} value={c.n} max={max} />)}</div>
        </Card>
        <Card className="p-5">
          <p className="mb-4 font-semibold text-ink">Proporción del semáforo</p>
          <div className="flex h-4 overflow-hidden rounded-full" role="img" aria-label={`Verde ${GAPS.traffic.verde} %, amarillo ${GAPS.traffic.amarillo} %, rojo ${GAPS.traffic.rojo} %`}>
            <div className="bg-sage-500" style={{ width: `${GAPS.traffic.verde}%` }} /><div className="bg-amber-line" style={{ width: `${GAPS.traffic.amarillo}%` }} /><div className="bg-alert" style={{ width: `${GAPS.traffic.rojo}%` }} />
          </div>
          <ul className="mt-4 flex flex-col gap-2 text-sm">
            <li className="flex justify-between"><span className="flex items-center gap-2"><span className="size-3 rounded-full bg-sage-500" />Verde · orientación</span><b>{GAPS.traffic.verde} %</b></li>
            <li className="flex justify-between"><span className="flex items-center gap-2"><span className="size-3 rounded-full bg-amber-line" />Amarillo · dupla</span><b>{GAPS.traffic.amarillo} %</b></li>
            <li className="flex justify-between"><span className="flex items-center gap-2"><span className="size-3 rounded-full bg-alert" />Rojo · derivación</span><b>{GAPS.traffic.rojo} %</b></li>
          </ul>
        </Card>
      </div>
      <div className="grid gap-3 @4xl:grid-cols-2">
        <Card className="p-5">
          <p className="mb-4 font-semibold text-ink">Consultas por semana</p>
          <div className="flex h-36 items-end gap-2" role="img" aria-label="Tendencia semanal de consultas en aumento">
            {GAPS.weeks.map((w, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><div className="w-full rounded-t-md bg-petrol-200" style={{ height: `${(w / wmax) * 100}%` }} /><span className="text-[11px] text-ink-muted">S{i + 1}</span></div>)}
          </div>
        </Card>
        <Card className="p-5">
          <p className="mb-1 font-semibold text-ink">Preguntas sin respuesta</p>
          <p className="mb-4 text-sm text-ink-muted">Agrupadas por similitud, sin datos personales.</p>
          <ul className="flex flex-col gap-3">{GAPS.unanswered.map((u) => <li key={u.topic}><Bar label={u.topic} value={u.n} max={GAPS.unanswered[0].n} /></li>)}</ul>
        </Card>
      </div>
      <DemoTag>Datos demostrativos</DemoTag>
    </APage>
  )
}

/* C14 — Usuarios y roles */
function UsersScreen() {
  return (
    <APage id="C14 · HU-46" title="Usuarios y roles" sub="Segundo factor obligatorio para entrar al backoffice." action={<Button icon={<Plus className="size-4" />}>Crear usuario</Button>}>
      <Table head={['Usuario', 'Rol', '2FA', 'Estado', '']} caption="Usuarios">
        {USERS.map((u) => (
          <tr key={u.id}>
            <td className="px-4 py-3"><p className="font-semibold text-ink">{u.name}</p><p className="text-xs text-ink-muted">{u.email}</p></td>
            <td className="px-4 py-3"><Badge tone="petrol">{ROLE_LABEL[u.role]}</Badge></td>
            <td className="px-4 py-3">{u.mfa ? <Badge tone="sage" icon={<ShieldCheck className="size-3" />}>Activo</Badge> : <Badge tone="amber" icon={<AlertTriangle className="size-3" />}>Pendiente</Badge>}</td>
            <td className="px-4 py-3 text-ink-soft">{u.status}</td>
            <td className="px-4 py-3 text-right"><Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} aria-label="Editar" /></td>
          </tr>
        ))}
      </Table>
      <Card className="p-5">
        <p className="font-semibold text-ink">Matriz de permisos (resumen)</p>
        <p className="mt-1 text-sm text-ink-soft">Dupla: contacto e invitaciones de sus familias · Curadora: documentos, canales, infografías, revisión, duplas y brechas · Admin. técnico: usuarios, roles, parámetros, auditoría y métricas. <b>Ningún rol ve conversaciones de familias.</b></p>
      </Card>
    </APage>
  )
}

/* C15 — Parámetros */
function Params() {
  const { notify } = useProto()
  const [vals, setVals] = useState(PARAMS.map((p) => p.value))
  return (
    <APage id="C15 · HU-48" title="Parámetros del asistente" sub="Los cambios aplican a las consultas siguientes y quedan en la auditoría con su valor anterior.">
      <Card className="divide-y divide-sand-100">
        {PARAMS.map((p, i) => (
          <div key={p.key} className="grid gap-2 p-4 @3xl:grid-cols-[1fr_260px] @3xl:items-center">
            <div><p className="font-semibold text-ink">{p.key}</p><p className="text-sm text-ink-muted">{p.hint}</p></div>
            <label className="sr-only" htmlFor={`p-${i}`}>{p.key}</label>
            <input id={`p-${i}`} value={vals[i]} onChange={(e) => setVals(vals.map((v, j) => (j === i ? e.target.value : v)))} className={inputCls()} />
          </div>
        ))}
      </Card>
      <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setVals(PARAMS.map((p) => p.value))}>Descartar</Button><Button onClick={() => notify('Parámetros guardados. Cambio registrado en auditoría.')}>Guardar cambios</Button></div>
    </APage>
  )
}

/* C16 — Evaluación y panel técnico */
function Evaluation() {
  const [running, setRunning] = useState(false)
  const [ran, setRan] = useState(true)
  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => { setRunning(false); setRan(true) }, 2000)
    return () => clearTimeout(t)
  }, [running])
  return (
    <APage id="C16 · HU-49 · HU-50" title="Evaluación y panel técnico" sub={`Set de evaluación de 51 preguntas · última corrida ${EVAL.run}`} action={<Button icon={<Play className="size-4" />} loading={running} onClick={() => setRunning(true)}>Ejecutar evaluación</Button>}>
      {ran && !running && <Banner tone="success">Todos los casos rojo fueron clasificados como rojo (9 de 9). Se puede publicar.</Banner>}
      <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
        <Stat label="Derivación roja" value="100 %" tone="sage" hint="Meta 100 % · bloqueante" />
        <Stat label="Derivación amarilla" value={`${EVAL.yellow} %`} hint="Meta ≥ 90 %" />
        <Stat label="Honestidad sin evidencia" value={`${EVAL.honesty} %`} hint="Meta ≥ 90 %" />
        <Stat label="Gasto del mes" value={`${EVAL.spend} %`} hint="Alerta al 80 %" />
      </div>
      <div className="grid gap-3 @4xl:grid-cols-2">
        <Card className="p-5">
          <p className="mb-4 font-semibold text-ink">Recuperación: fuente esperada en top-5, por categoría</p>
          <div className="flex flex-col gap-3">{EVAL.byCat.map((c) => <Bar key={c.cat} label={`${c.cat} · ${CATEGORIES[c.cat].friendly}`} value={c.pct} max={100} suffix=" %" />)}</div>
          <p className="mt-3 text-xs text-ink-muted">Meta ≥ 80 %. CAT-03 bajo la meta.</p>
        </Card>
        <Card className="p-5">
          <p className="mb-4 font-semibold text-ink">Disponibilidad y rendimiento</p>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-ink-muted">Disponibilidad</dt><dd className="text-lg font-semibold text-ink">{EVAL.uptime}</dd></div>
            <div><dt className="text-ink-muted">Inicio respuesta p95</dt><dd className="text-lg font-semibold text-ink">{EVAL.latency}</dd></div>
            <div><dt className="text-ink-muted">Errores (24 h)</dt><dd className="text-lg font-semibold text-ink">0,4 %</dd></div>
            <div><dt className="text-ink-muted">Base vectorial</dt><dd className="text-lg font-semibold text-ink">Operativa</dd></div>
          </dl>
          <p className="mt-3 text-xs text-ink-muted">Los términos técnicos solo aparecen en este panel, nunca en las vistas de familias.</p>
        </Card>
      </div>
    </APage>
  )
}

/* C17 — Auditoría */
function Audit() {
  return (
    <APage id="C17 · HU-47" title="Registro de auditoría" sub="Solo lectura. Nadie puede editar ni borrar estos registros." action={<Button variant="secondary" icon={<Filter className="size-4" />}>Filtrar</Button>}>
      <Table head={['Fecha y hora', 'Usuario', 'Acción', 'Objeto']} caption="Auditoría">
        {AUDIT.map((a) => (
          <tr key={a.when}>
            <td className="px-4 py-3 whitespace-nowrap text-ink-muted tabular-nums">{a.when}</td>
            <td className="px-4 py-3 text-ink">{a.who}</td>
            <td className="px-4 py-3 font-semibold text-ink">{a.action}</td>
            <td className="px-4 py-3 font-mono text-xs text-ink-soft">{a.object}</td>
          </tr>
        ))}
      </Table>
      <p className="flex items-center gap-2 text-sm text-ink-muted"><Lock className="size-4" /> Registro inmutable · <Users className="size-4" /> sin contenido de conversaciones.</p>
    </APage>
  )
}
