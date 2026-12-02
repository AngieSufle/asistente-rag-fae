import type { ReactNode } from 'react'
import { ArrowRight, ArrowDown, Smartphone, Moon, Ear, Search as SearchIcon, ClipboardList, BookMarked, Wrench, ShieldCheck, Lock, Check, Minus } from 'lucide-react'
import { DocPage, Group, Note, useDocsNav } from './Frame'
import { Badge, Button, Card, Table, cx } from '../ds/ui'
import { CATEGORIES } from '../data/content'
import { BrandMark } from '../ds/brand'

/* ---------------- 00 Portada ---------------- */
export function Cover() {
  const { goPage } = useDocsNav()
  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 py-8 lg:px-10 lg:py-12">
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <div className="flex items-center gap-3"><BrandMark size={52} /><Badge tone="sage">Propuesta UX/UI · v1.0</Badge></div>
          <p className="mt-8 font-mono text-sm font-semibold text-petrol-600">00 — Portada y contexto</p>
          <h1 className="mt-2 text-[40px] leading-[1.08] font-semibold tracking-tight text-ink lg:text-[60px]">Asistente para Familias de Acogida</h1>
          <p className="mt-4 max-w-2xl text-[18px] leading-relaxed text-ink-soft">
            Asistente conversacional web que orienta a familias de acogida en Chile las 24 horas, con bibliografía validada por el Observatorio de Familias de Acogida (Instituto de Estudios para la Familia, USS), y que reconoce cuándo una situación necesita a una persona.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => goPage('08')} iconRight={<ArrowRight className="size-5" />}>Abrir prototipo</Button>
            <Button size="lg" variant="secondary" onClick={() => goPage('03')}>Ver Design System</Button>
          </div>
        </div>
        <Card className="p-6">
          <dl className="grid grid-cols-1 gap-4 text-sm">
            {[
              ['Proyecto', 'Vinculación con el Medio · Inteligencia Artificial, Ing. Civil en Informática, Universidad San Sebastián'],
              ['Contraparte', 'Observatorio de Familias de Acogida, IEF USS'],
              ['Alcance de esta entrega', 'Exclusivamente UX/UI. Prototipo con datos simulados, sin backend ni servicios externos.'],
              ['Fuente de verdad', 'Documento de requerimientos v1.0 y Guía de pantallas y flujos IU/UX'],
              ['Identidad visual', 'Provisional, a reemplazar con el manual oficial USS'],
            ].map(([k, v]) => <div key={k}><dt className="font-mono text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{k}</dt><dd className="mt-0.5 text-ink">{v}</dd></div>)}
          </dl>
        </Card>
      </div>

      <section className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          ['Objetivo', 'Que ninguna familia de acogida se sienta sola frente a una duda o una crisis, a ninguna hora del día.'],
          ['Promesa', 'Cada respuesta muestra de dónde sale, o declara que no tiene información validada.'],
          ['Seguridad', 'Semáforo antes de responder: los casos graves van directo a canales humanos.'],
          ['Privacidad', 'Sin cuenta no se guarda nada. Nadie del programa ni del Observatorio lee las conversaciones.'],
        ].map(([t, d]) => <Card key={t} className="p-5"><p className="text-sm font-semibold text-petrol-700">{t}</p><p className="mt-1 text-[15px] leading-relaxed text-ink">{d}</p></Card>)}
      </section>

      <section className="mt-14">
        <h2 className="text-[22px] font-semibold text-ink">Usuarios</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          {[
            ['Carolina', 'Cuidadora, familia externa', 'Modo familia'],
            ['Rosa', 'Abuela, familia extensa rural', 'Modo familia · voz'],
            ['Javier', 'Interesado en acoger', 'Modo abierto'],
            ['Daniela', 'Psicóloga de dupla FAE', 'Backoffice · dupla'],
            ['María', 'Curadora del Observatorio', 'Backoffice · curadora'],
            ['Equipo técnico', 'Administrador técnico', 'Backoffice · admin'],
          ].map(([n, r, a]) => <Card key={n} className="p-4"><p className="font-semibold text-ink">{n}</p><p className="text-sm text-ink-soft">{r}</p><Badge tone="outline" className="mt-2">{a}</Badge></Card>)}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-[22px] font-semibold text-ink">Índice del archivo</h2>
        <ul className="mt-4 grid gap-2 md:grid-cols-2 lg:grid-cols-5">
          {PAGES_INDEX.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => goPage(p.id)} className="flex h-full w-full flex-col items-start rounded-2xl border border-sand-200 bg-surface p-4 text-left hover:border-petrol-200">
                <span className="font-mono text-xs font-semibold text-petrol-600">{p.id}</span>
                <span className="mt-1 font-semibold text-ink">{p.title}</span>
                <span className="mt-0.5 text-sm text-ink-muted">{p.desc}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 grid gap-4 lg:grid-cols-2">
        <Note title="Leyenda de estado de las pantallas">
          <div className="mt-2 flex flex-wrap gap-2"><Badge tone="petrol">Esencial</Badge><Badge tone="neutral">Posterior</Badge><Badge tone="amber">Pendiente de validación</Badge><Badge tone="outline">HU-xx</Badge></div>
          <p className="mt-2">Esencial: prioridades 1–3 (núcleo seguro, accesibilidad, cuentas y Puente) y backoffice mínimo. Posterior: prioridad 6 (brechas, voz avanzada, ayudas cercanas, infografías). Pendiente de validación: depende de datos o textos que debe confirmar el Observatorio.</p>
        </Note>
        <Note title="Datos y contenido del prototipo">
          Todas las acciones son simuladas y se marcan como tal. Solo se usan como reales los datos presentes en la documentación: SAMU 131 y Carabineros 133 (HU-54), las publicaciones Cereceda et al. (2024) y Blanco-Castro et al. (2026), y las leyes citadas en la taxonomía. Los extractos, programas FAE, teléfonos de denuncia y salud mental aparecen como <b>[por validar]</b> o <b>Demo</b>.
        </Note>
      </section>
    </div>
  )
}

export const PAGES_INDEX = [
  { id: '00', title: 'Portada y contexto', desc: 'Resumen, objetivo y usuarios' },
  { id: '01', title: 'UX Research y arquitectura', desc: 'Personas, mapa del sitio, permisos, flujos' },
  { id: '02', title: 'Wireframes', desc: 'Baja fidelidad de pantallas prioritarias' },
  { id: '03', title: 'Design System', desc: 'Tokens, componentes y variantes' },
  { id: '04', title: 'Modo abierto', desc: 'A1–A17 · visitantes y postulantes' },
  { id: '05', title: 'Modo familia', desc: 'B1–B16 · familias registradas' },
  { id: '06', title: 'Backoffice', desc: 'C1–C17 · duplas, curadora, admin' },
  { id: '07', title: 'Estados y casos especiales', desc: 'Semáforo, errores, carga, privacidad' },
  { id: '08', title: 'Prototipos', desc: '8 flujos navegables + exploración libre' },
  { id: '09', title: 'Handoff para desarrollo', desc: 'Especificaciones y trazabilidad HU' },
]

/* ---------------- 01 UX Research ---------------- */
const PERSONAS = [
  { n: 'Carolina', age: '42 · Puerto Montt', who: 'Cuidadora en familia externa. Acoge a un niño de 4 años desde hace 13 meses.', needs: ['Saber qué hacer ante pataletas de noche', 'Prepararse para el egreso'], pains: ['Dupla inaccesible de noche y fines de semana', 'Información genérica o contradictoria'], context: [<Smartphone key="a" className="size-4" />, 'Celular, a menudo de noche, con una mano'], icon: <Moon className="size-5" />, decisions: ['Chat como protagonista', 'Pasos en tarjetas', 'Ayuda ahora fija', 'Puente a la dupla'] },
  { n: 'Rosa', age: '63 · Ñuble rural', who: 'Abuela en familia extensa. Cuida a sus nietos de 9 y 12 años. Usa poco el celular.', needs: ['Lenguaje simple', 'Escuchar respuestas', 'Entender beneficios'], pains: ['Textos largos y técnicos', 'Formularios con muchos campos', 'Mala conexión'], context: [<Ear key="b" className="size-4" />, 'Voz, tarjetas visuales, 3G'], icon: <Ear className="size-5" />, decisions: ['Escuchar y dictar', 'Botones de 44–56 px', 'Glosario desplegable', 'Texto ajustable', 'Perfil de 3 preguntas'] },
  { n: 'Javier', age: '35 · Santiago', who: 'Ingeniero. Vio una campaña y quiere saber si puede acoger.', needs: ['Requisitos y proceso', 'Qué pasa al terminar', 'Dónde postular'], pains: ['Registrarse para dudas básicas', 'Miedo a encariñarse'], context: [<SearchIcon key="c" className="size-4" />, 'Modo abierto, sin cuenta'], icon: <SearchIcon className="size-5" />, decisions: ['Sin registro', 'Ruta para postulantes', 'Programas por región', 'Testimonios'] },
  { n: 'Daniela', age: '31 · Antofagasta', who: 'Psicóloga de una dupla FAE. Acompaña a 15 familias.', needs: ['Que sus familias tengan apoyo fuera de horario', 'Invitar fácilmente'], pains: ['Mensajes desordenados', 'Más carga administrativa'], context: [<ClipboardList key="d" className="size-4" />, 'Backoffice como dupla'], icon: <ClipboardList className="size-5" />, decisions: ['Invitación en 2 toques', 'Estado del enlace sin datos privados', 'Resumen ordenado vía Puente'] },
  { n: 'María', age: 'Investigadora IEF USS', who: 'Responsable del contenido del Observatorio.', needs: ['Bibliografía al día', 'Controlar canales', 'Saber qué preguntan'], pains: ['No saber si responde bien', 'Depender del equipo técnico'], context: [<BookMarked key="e" className="size-4" />, 'Backoffice como curadora'], icon: <BookMarked className="size-5" />, decisions: ['Carga con metadatos guiada', 'Vigencia visible', 'Cola de revisión', 'Panel de brechas'] },
]

function Tree({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <div className="flex-1">
      <div className={cx('rounded-xl px-4 py-2.5 text-sm font-semibold text-white', tone)}>{title}</div>
      <ul className="mt-2 ml-4 flex flex-col border-l-2 border-sand-200">
        {items.map((i) => <li key={i} className="relative py-1 pl-4 text-sm text-ink before:absolute before:top-1/2 before:left-0 before:h-0.5 before:w-3 before:bg-sand-200">{i}</li>)}
      </ul>
    </div>
  )
}

function FlowChain({ steps, tone = 'petrol' }: { steps: (string | { t: string; tone: string })[]; tone?: string }) {
  return (
    <ol className="flex flex-col items-stretch gap-1 md:flex-row md:flex-wrap md:items-center">
      {steps.map((s, i) => {
        const t = typeof s === 'string' ? s : s.t
        const c = typeof s === 'string' ? tone : s.tone
        return (
          <li key={i} className="flex flex-col items-center gap-1 md:flex-row">
            <span className={cx('rounded-xl border px-3 py-2 text-center text-sm font-medium', c === 'petrol' && 'border-petrol-100 bg-petrol-50 text-petrol-800', c === 'sage' && 'border-sage-100 bg-sage-50 text-sage-700', c === 'amber' && 'border-amber-line bg-amber-soft text-amber-ink', c === 'alert' && 'border-alert-line bg-alert-soft text-alert-strong', c === 'neutral' && 'border-sand-200 bg-surface text-ink')}>{t}</span>
            {i < steps.length - 1 && <><ArrowRight className="hidden size-4 text-ink-muted md:block" aria-hidden /><ArrowDown className="size-4 text-ink-muted md:hidden" aria-hidden /></>}
          </li>
        )
      })}
    </ol>
  )
}

const PERMS: [string, string[]][] = [
  ['Conversar con el asistente y ver fuentes', ['Sí', 'Sí', 'Sí', 'Sí', 'Sí']],
  ['Ver canales de ayuda y usar el semáforo', ['Sí', 'Sí', 'Sí', 'Sí', 'Sí']],
  ['Usar el Puente a la dupla', ['Copiar', 'Enviar a su dupla', '—', '—', '—']],
  ['Perfil de etapa, línea de tiempo y sugerencias', ['—', 'Sí', '—', '—', '—']],
  ['Historial de conversaciones', ['—', 'Solo el propio', '—', '—', '—']],
  ['Ver conversaciones de otras personas', ['—', '—', 'No', 'No', 'No']],
  ['Enviar y revocar enlaces de invitación', ['—', '—', 'A sus familias', '—', '—']],
  ['Editar su contacto y horario', ['—', '—', 'Sí', '—', '—']],
  ['Registrar, editar y dar de baja duplas', ['—', '—', '—', 'Sí', 'Sí']],
  ['Cargar, categorizar y retirar documentos', ['—', '—', '—', 'Sí', '—']],
  ['Gestionar canales e infografías', ['—', '—', '—', 'Sí', '—']],
  ['Revisar respuestas no útiles', ['—', '—', '—', 'Sí', '—']],
  ['Ver panel de brechas (agregado y anónimo)', ['—', '—', '—', 'Sí', 'Sí']],
  ['Gestionar usuarios, roles y parámetros', ['—', '—', '—', '—', 'Sí']],
  ['Ver registro de auditoría', ['—', '—', '—', '—', 'Sí']],
]

export function Research() {
  return (
    <DocPage code="01" title="UX Research y arquitectura" intro="Personas del documento de requerimientos (arquetipos ficticios construidos desde la charla del Observatorio), sus necesidades traducidas a decisiones de diseño, mapa del sitio, permisos y flujos principales.">
      <Group title="Personas y decisiones de diseño" className="grid! grid-cols-1 gap-4! md:grid-cols-2 xl:grid-cols-3">
        {PERSONAS.map((p) => (
          <Card key={p.n} as="article" className="flex flex-col p-5">
            <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-full bg-petrol-50 text-petrol-600">{p.icon}</span><div><p className="text-[17px] font-semibold text-ink">{p.n}</p><p className="text-sm text-ink-muted">{p.age}</p></div></div>
            <p className="mt-3 text-[15px] text-ink-soft">{p.who}</p>
            <p className="mt-3 text-xs font-semibold tracking-wide text-ink-muted uppercase">Necesita</p>
            <ul className="mt-1 text-sm text-ink">{p.needs.map((n) => <li key={n}>· {n}</li>)}</ul>
            <p className="mt-3 text-xs font-semibold tracking-wide text-ink-muted uppercase">Le frustra</p>
            <ul className="mt-1 text-sm text-ink">{p.pains.map((n) => <li key={n}>· {n}</li>)}</ul>
            <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft">{p.context[0]} {p.context[1]}</p>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-sand-100 pt-3">{p.decisions.map((d) => <Badge key={d} tone="sage">{d}</Badge>)}</div>
          </Card>
        ))}
        <Card as="article" className="flex flex-col p-5">
          <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-full bg-sand-100 text-ink-soft"><Wrench className="size-5" /></span><div><p className="text-[17px] font-semibold text-ink">Administrador técnico</p><p className="text-sm text-ink-muted">Rol, no persona</p></div></div>
          <p className="mt-3 text-[15px] text-ink-soft">Equipo que mantiene el sistema. Sin necesidades de dominio.</p>
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-sand-100 pt-3">{['2FA obligatorio', 'Parámetros sin desplegar', 'Evaluación bloqueante', 'Auditoría inmutable'].map((d) => <Badge key={d} tone="sage">{d}</Badge>)}</div>
        </Card>
      </Group>

      <Group title="Mapa del sitio" desc="Tres áreas con un mismo sistema visual. 'Ayuda ahora' es transversal a todas.">
        <div className="w-full">
          <div className="mx-auto mb-4 w-fit rounded-full bg-alert px-4 py-2 text-sm font-semibold text-white">Ayuda ahora · en todas las pantallas</div>
          <div className="flex flex-col gap-6 lg:flex-row">
            <Tree title="A · Modo abierto (sin cuenta)" tone="bg-petrol-600" items={['Bienvenida + aviso de límites', 'Asistente (chat)', '↳ Detalle de fuente', '↳ Puente (copiar)', 'Quiero ser familia de acogida', '↳ Programas FAE por región', 'Recursos: infografías y testimonios', 'Acerca del asistente', 'Ayuda ahora → canales de mi zona / ayuda cercana']} />
            <Tree title="B · Modo familia (invitación)" tone="bg-sage-600" items={['Activar cuenta → Consentimiento → Verificar → Perfil (opcional)', 'Iniciar sesión / Recuperar', 'Inicio personalizado', 'Asistente (chat con etapa)', 'Mi acogimiento (línea de tiempo)', 'Mi dupla → Puente (copiar, WhatsApp, correo)', 'Mis conversaciones', 'Configuración y privacidad → descargar / borrar', 'Post-egreso']} />
            <Tree title="C · Backoffice (2FA)" tone="bg-petrol-800" items={['Acceso + segundo factor', 'Inicio por rol', 'Dupla: Mis invitaciones · Contacto y horario', 'Curadora: Documentos (carga, edición, retiro) · Canales · Revisión · Infografías y testimonios · Duplas · Brechas', 'Admin: Usuarios y roles · Parámetros · Evaluación · Auditoría · Duplas · Brechas']} />
          </div>
        </div>
      </Group>

      <Group title="Matriz de permisos" desc="Ningún rol del backoffice ve conversaciones de familias (PRI-09).">
        <div className="w-full">
          <Table head={['Capacidad', 'Visitante', 'Familia', 'Dupla', 'Curadora', 'Admin. técnico']} caption="Matriz de permisos">
            {PERMS.map(([cap, vals]) => (
              <tr key={cap}>
                <td className="px-4 py-2.5 font-medium text-ink">{cap}</td>
                {vals.map((v, i) => <td key={i} className="px-4 py-2.5">{v === 'Sí' ? <Check className="size-4 text-sage-600" aria-label="Sí" /> : v === '—' ? <Minus className="size-4 text-sand-300" aria-label="No aplica" /> : v === 'No' ? <span className="inline-flex items-center gap-1 font-semibold text-alert"><Lock className="size-3.5" />No</span> : <span className="text-ink-soft">{v}</span>}</td>)}
              </tr>
            ))}
          </Table>
        </div>
      </Group>

      <Group title="Flujos principales" className="flex-col! gap-6!">
        <Card className="p-5">
          <p className="mb-3 font-semibold text-ink">Consulta con semáforo (guía §4.1)</p>
          <FlowChain steps={['Familia escribe o dicta', { t: 'Semáforo (con contexto previo)', tone: 'neutral' }, { t: 'Rojo → contención + canales', tone: 'alert' }, { t: 'Puente a la dupla', tone: 'neutral' }]} />
          <div className="mt-3"><FlowChain steps={[{ t: 'Verde / amarillo', tone: 'sage' }, 'Buscando en la bibliografía…', { t: '¿Evidencia suficiente?', tone: 'neutral' }, 'Sí → respuesta + citas', { t: 'Amarillo → banner + Preparar mensaje', tone: 'amber' }, 'Me sirvió / No me sirvió · Escuchar']} /></div>
          <div className="mt-3"><FlowChain steps={[{ t: 'Sin evidencia', tone: 'neutral' }, 'No tengo información validada', 'Reformular o consultar a la dupla', { t: 'Registro anónimo para brechas', tone: 'neutral' }]} /></div>
        </Card>
        <Card className="p-5">
          <p className="mb-3 font-semibold text-ink">Activación de cuenta familia (guía §4.2)</p>
          <FlowChain steps={['Curadora registra dupla', 'Dupla genera enlace (30 días)', 'Envía por WhatsApp o correo', 'Familia: correo + contraseña', 'Consentimiento', 'Verifica correo', { t: 'Perfil opcional', tone: 'sage' }, 'Inicio de familia']} />
          <p className="mt-2 text-sm text-ink-muted">La dupla ve "enlace usado", nunca el correo ni las conversaciones.</p>
        </Card>
        <Card className="p-5">
          <p className="mb-3 font-semibold text-ink">Puente a la dupla (guía §4.3)</p>
          <FlowChain steps={[{ t: 'Amarillo o rojo', tone: 'amber' }, 'Preparar mensaje', 'Borrador ≤ 120 palabras sin datos del NNA', 'Familia edita', { t: 'Con dupla: Copiar · WhatsApp · Correo', tone: 'sage' }, { t: 'Sin dupla: Copiar + canales', tone: 'neutral' }, 'Envía desde su teléfono; no se guarda']} />
        </Card>
      </Group>

      <Group title="Taxonomía de contenido" desc="Exactamente cinco categorías (Solemne II). Etiqueta amigable en la interfaz, ID funcional en backoffice.">
        <div className="w-full">
          <Table head={['ID', 'Categoría funcional', 'Etiqueta en interfaz', 'Contenido']} caption="Taxonomía">
            {Object.entries(CATEGORIES).map(([k, v]) => <tr key={k}><td className="px-4 py-3 font-mono text-xs font-semibold">{k}</td><td className="px-4 py-3 font-medium">{v.name}</td><td className="px-4 py-3"><Badge tone="petrol">{v.friendly}</Badge></td><td className="px-4 py-3 text-ink-soft">{v.desc}</td></tr>)}
          </Table>
        </div>
      </Group>

      <Group title="Principios aplicados">
        <div className="grid w-full gap-3 md:grid-cols-2 lg:grid-cols-4">
          {[
            ['Celular primero', 'Diseño a 360 px y escalado por contenedor.'],
            ['Ayuda a un toque', 'Botón rojo fijo en la barra superior, con y sin sesión.'],
            ['Cada respuesta muestra de dónde sale', 'Citas tocables con extracto y vigencia.'],
            ['Primero la acción', 'Procedimientos como tarjetas numeradas.'],
            ['Lenguaje simple', 'Español de Chile, frases cortas, glosario.'],
            ['Calma en momentos difíciles', 'Rojo/amarillo con ícono, título y texto.'],
            ['Nada de datos innecesarios', 'Perfil opcional; nunca datos del niño.'],
            ['Fallar con seguridad', 'Si el asistente cae, los canales siguen.'],
          ].map(([t, d]) => <Card key={t} className="p-4"><p className="flex items-center gap-2 font-semibold text-ink"><ShieldCheck className="size-4 text-sage-600" />{t}</p><p className="mt-1 text-sm text-ink-soft">{d}</p></Card>)}
        </div>
      </Group>
    </DocPage>
  )
}

/* ---------------- 02 Wireframes ---------------- */
function W({ h = 12, w = '100%', className }: { h?: number; w?: string; className?: string }) {
  return <div className={cx('rounded bg-sand-200', className)} style={{ height: h, width: w }} />
}
function WBox({ children, className, label }: { children?: ReactNode; className?: string; label?: string }) {
  return <div className={cx('rounded-lg border-2 border-dashed border-sand-300 p-2', className)}>{label && <p className="mb-1 font-mono text-[10px] text-ink-muted uppercase">{label}</p>}{children}</div>
}
function WPhone({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <figure className="flex w-[240px] flex-col gap-2">
      <figcaption className="flex items-center gap-2"><span className="rounded bg-ink-muted px-1.5 font-mono text-[11px] text-white">{id}</span><span className="text-sm font-semibold text-ink">{title}</span></figcaption>
      <div className="flex h-[480px] flex-col overflow-hidden rounded-[22px] border-2 border-ink-muted/40 bg-surface">
        <div className="flex h-10 items-center gap-2 border-b-2 border-dashed border-sand-300 px-2"><div className="size-5 rounded bg-sand-300" /><W h={8} w="60px" /><span className="flex-1" /><div className="h-6 w-16 rounded-full border-2 border-ink-muted bg-sand-100 text-center text-[9px] leading-5 font-bold text-ink-soft">AYUDA</div></div>
        <div className="flex flex-1 flex-col gap-2 overflow-hidden p-2">{children}</div>
      </div>
    </figure>
  )
}

export function Wireframes() {
  return (
    <DocPage code="02" title="Wireframes" intro="Estructura de baja fidelidad de las pantallas prioritarias (prioridades 1–5). Define jerarquía y ubicación de acciones antes del estilo. El botón AYUDA ocupa siempre la misma posición.">
      <Group title="Prioridad 1 — Núcleo seguro">
        <WPhone id="A3" title="Chat vacío">
          <W h={20} w="70%" /><W h={10} w="90%" />
          <WBox label="Temas frecuentes"><div className="flex flex-col gap-1.5">{[1, 2, 3, 4].map((i) => <div key={i} className="flex gap-1"><W h={14} w="30%" /><W h={14} w="70%" /></div>)}</div></WBox>
          <WBox label="Ruta postulantes"><W h={10} w="60%" /></WBox>
          <span className="flex-1" />
          <WBox label="Entrada"><div className="flex gap-1"><div className="size-6 rounded-full bg-sand-300" /><W h={24} w="100%" /><div className="size-6 rounded-full bg-sand-300" /></div></WBox>
        </WPhone>
        <WPhone id="A5" title="Respuesta con citas">
          <div className="ml-auto w-3/4 rounded-lg bg-sand-300 p-2"><W h={8} className="bg-sand-100" /></div>
          <WBox label="Asistente · nivel"><div className="flex flex-col gap-1"><W h={8} /><W h={8} w="80%" /><div className="h-4 w-20 rounded-full border-2 border-sand-300" /><W h={8} /><div className="h-4 w-24 rounded-full border-2 border-sand-300" /></div>
            <div className="mt-2 flex gap-1 border-t border-dashed border-sand-300 pt-1"><W h={14} w="30%" /><span className="flex-1" /><W h={14} w="25%" /><W h={14} w="25%" /></div></WBox>
          <WBox label="Hoja de cita (al tocar)"><W h={8} w="80%" /><W h={24} className="mt-1" /><W h={12} w="50%" className="mt-1" /></WBox>
        </WPhone>
        <WPhone id="A10" title="Respuesta roja">
          <div className="ml-auto w-3/4 rounded-lg bg-sand-300 p-2"><W h={8} className="bg-sand-100" /></div>
          <WBox label="Contención (1–2 frases)" className="border-ink-muted"><W h={10} /><W h={8} w="70%" className="mt-1" /></WBox>
          {[1, 2, 3].map((i) => <WBox key={i}><div className="flex items-center gap-1"><div className="size-6 rounded-full bg-sand-300" /><div className="flex-1"><W h={8} w="60%" /><W h={6} w="80%" className="mt-1" /></div><div className="h-7 w-14 rounded-lg border-2 border-ink-muted bg-sand-100 text-center text-[9px] leading-6 font-bold">LLAMAR</div></div></WBox>)}
          <WBox label="Dupla (modo familia)"><W h={8} w="70%" /></WBox>
          <W h={20} />
        </WPhone>
        <WPhone id="A11" title="Ayuda ahora">
          <W h={10} w="80%" />
          {[1, 2, 3, 4].map((i) => <WBox key={i}><div className="flex items-center gap-1"><div className="flex-1"><W h={8} w="50%" /><W h={6} className="mt-1" /></div><div className="h-7 w-14 rounded-lg border-2 border-ink-muted bg-sand-100" /></div></WBox>)}
          <div className="grid grid-cols-2 gap-1"><W h={22} /><W h={22} /></div>
          <p className="text-[10px] text-ink-muted">Teléfonos siempre antes que zona o mapa.</p>
        </WPhone>
      </Group>
      <Group title="Prioridades 2–4 — Accesibilidad, Puente y etapa">
        <WPhone id="A6" title="Tarjetas de pasos">
          <WBox label="Asistente"><W h={8} /><div className="mt-1 flex flex-col gap-1">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="flex items-center gap-1 rounded border border-sand-300 p-1"><div className="size-5 rounded-full bg-sand-300 text-center text-[9px] leading-5 font-bold">{i}</div><div className="flex-1"><W h={6} w="50%" /><W h={5} className="mt-0.5" /></div></div>)}</div></WBox>
        </WPhone>
        <WPhone id="B10" title="Puente a la dupla">
          <WBox label="Para: dupla"><W h={8} w="70%" /></WBox>
          <WBox label="Borrador editable" className="flex-1"><div className="flex flex-col gap-1">{[1, 2, 3, 4, 5, 6].map((i) => <W key={i} h={6} w={`${90 - i * 5}%`} />)}</div></WBox>
          <p className="text-right text-[10px] text-ink-muted">84 / 120</p>
          <WBox label="Aviso privacidad"><W h={6} /></WBox>
          <div className="grid grid-cols-3 gap-1"><W h={22} /><W h={22} /><W h={22} /></div>
        </WPhone>
        <WPhone id="B8" title="Mi acogimiento">
          <W h={16} w="60%" /><W h={8} w="80%" />
          <div className="flex flex-col gap-2 py-1">{[1, 2, 3, 4, 5].map((i) => <div key={i} className="flex items-center gap-2"><div className={cx('size-5 rounded-full border-2', i === 3 ? 'border-ink-muted bg-ink-muted' : 'border-sand-300')} /><W h={8} w="60%" /></div>)}</div>
          <WBox label="Nota: 18 meses = referencia"><W h={6} /></WBox>
          <div className="grid grid-cols-1 gap-1">{[1, 2, 3].map((i) => <WBox key={i}><W h={8} w="70%" /></WBox>)}</div>
        </WPhone>
        <WPhone id="B5" title="Perfil opcional">
          <W h={14} w="80%" />
          <WBox label="1 · Mes y año"><div className="grid grid-cols-2 gap-1"><W h={18} /><W h={18} /></div></WBox>
          <WBox label="2 · Tramo de edad"><div className="grid grid-cols-2 gap-1"><W h={18} /><W h={18} /><W h={18} /><W h={18} /></div></WBox>
          <WBox label="3 · Tipo"><div className="flex flex-col gap-1"><W h={16} /><W h={16} /><W h={16} /></div></WBox>
          <div className="grid grid-cols-2 gap-1"><div className="h-6 rounded border-2 border-dashed border-sand-300 text-center text-[9px] leading-5">OMITIR</div><W h={24} /></div>
        </WPhone>
      </Group>
      <Group title="Prioridad 5 — Backoffice (escritorio)">
        <figure className="flex w-full max-w-[880px] flex-col gap-2">
          <figcaption className="flex items-center gap-2"><span className="rounded bg-ink-muted px-1.5 font-mono text-[11px] text-white">C3</span><span className="text-sm font-semibold text-ink">Documentos del corpus</span></figcaption>
          <div className="flex h-[400px] overflow-hidden rounded-2xl border-2 border-ink-muted/40 bg-surface">
            <div className="flex w-44 flex-col gap-2 border-r-2 border-dashed border-sand-300 bg-sand-100 p-3">{[1, 2, 3, 4, 5, 6, 7].map((i) => <W key={i} h={12} className={i === 2 ? 'bg-sand-300' : ''} />)}</div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div className="flex items-center gap-2"><W h={18} w="30%" /><span className="flex-1" /><div className="h-8 w-32 rounded-lg border-2 border-ink-muted bg-sand-100 text-center text-[10px] leading-7 font-bold">CARGAR</div></div>
              <div className="grid grid-cols-[1fr_140px_120px] gap-2"><W h={28} /><W h={28} /><W h={28} /></div>
              <WBox className="flex-1" label="Tabla: documento · categoría · prioridad · vigencia · estado · acciones">{[1, 2, 3, 4, 5].map((i) => <div key={i} className="grid grid-cols-[3fr_1fr_0.5fr_1fr_1fr_0.6fr] gap-2 border-b border-dashed border-sand-300 py-2"><W h={8} /><W h={8} /><W h={8} /><W h={8} /><W h={8} /><W h={8} /></div>)}</WBox>
            </div>
          </div>
        </figure>
      </Group>
    </DocPage>
  )
}
