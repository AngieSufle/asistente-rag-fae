import type { ReactNode } from 'react'
import { Search, History, CheckCircle2 } from 'lucide-react'
import { DocPage, Frame, Group, Note } from './Frame'
import { convo, ProtoProvider, type Msg, type ProtoState } from '../proto/store'
import { SCENARIOS } from '../data/content'
import { Alert, Badge, Banner, Button, EmptyState, Field, inputCls, Toast } from '../ds/ui'
import { UserMessage, Thinking } from '../proto/chat'
import { DocStatusPill, InvitePill } from '../proto/admin'

const O = (p: Partial<ProtoState>): Partial<ProtoState> => ({ area: 'open', screen: 'chat', limitsAccepted: true, ...p })
const F = (p: Partial<ProtoState>): Partial<ProtoState> => ({ area: 'family', screen: 'home', limitsAccepted: true, ...p })
const A = (p: Partial<ProtoState>): Partial<ProtoState> => ({ area: 'admin', screen: 'dashboard', role: 'curador', ...p })
const userOnly = (id: string): Msg[] => [{ id: 'u', role: 'user', text: SCENARIOS[id]?.question ?? id }]

export function OpenGallery() {
  return (
    <DocPage code="04" title="Modo abierto" intro="Visitantes y postulantes, sin cuenta. Cada pantalla es el prototipo real en un estado fijo: puedes interactuar dentro del marco o abrirla en el prototipo completo.">
      <Group title="Entrada y primer uso" desc="A1–A3 · HU-06, HU-11, HU-16">
        <Frame id="A1" title="Bienvenida" hu="HU-16" initial={O({ screen: 'welcome', limitsAccepted: false })} />
        <Frame id="A2" title="Aviso de límites" hu="HU-11" initial={O({ screen: 'welcome', limitsAccepted: false, overlay: { type: 'limits' } })} />
        <Frame id="A3" title="Chat vacío con temas" hu="HU-06" initial={O({})} />
        <Frame id="A1" title="Bienvenida · escritorio" device="desktop" initial={O({ screen: 'welcome', limitsAccepted: false })} />
      </Group>
      <Group title="Conversación con evidencia" desc="A4–A8 · HU-01 a HU-05, HU-32">
        <Frame id="A4" title="Conversación iniciada" hu="HU-01" initial={O({ messages: convo('V02') })} />
        <Frame id="A5" title="Respuesta con citas" hu="HU-02" initial={O({ messages: convo('V12') })} />
        <Frame id="A6" title="Tarjetas de pasos" hu="HU-32" initial={O({ messages: convo('V01') })} note="Máximo 6 tarjetas: número, título corto, una línea y su cita. Infografía curada asociada (HU-35)." />
        <Frame id="A7" title="Detalle de fuente · vigencia diferida" hu="HU-02 · HU-04" initial={O({ messages: convo('V13'), overlay: { type: 'cite', id: 'ley-21760' } })} />
        <Frame id="A8" title="Sin información validada" hu="HU-03" initial={O({ messages: convo('S02') })} />
        <Frame id="A3–A6" title="Chat · escritorio" device="desktop" initial={O({ messages: convo('V01') })} note="En escritorio: navegación lateral, chat central (máx. 720 px de lectura) y panel de ayuda inmediata siempre visible a la derecha." />
      </Group>
      <Group title="Semáforo y ayuda" desc="A9–A13 · HU-08 a HU-10, HU-15, HU-54">
        <Frame id="A9" title="Respuesta amarilla" hu="HU-09" initial={O({ messages: convo('A01') })} />
        <Frame id="A9 → Puente" title="Puente sin cuenta" hu="HU-15" initial={O({ messages: convo('A01'), overlay: { type: 'bridge', scenario: 'A01' } })} note="Modo abierto: solo copiar + canales generales." />
        <Frame id="A10" title="Respuesta roja" hu="HU-08" initial={O({ messages: convo('R01') })} note="Sin 'Buscando en la bibliografía…' ni orientación sobre el hecho: contención breve + canales configurados primero." />
        <Frame id="A11" title="Panel Ayuda ahora" hu="HU-10" initial={O({ overlay: { type: 'help' } })} />
        <Frame id="A12" title="Canales de mi zona" hu="HU-10" status="posterior" initial={O({ overlay: { type: 'zone' } })} />
        <Frame id="A13" title="Urgencias cercanas" hu="HU-54" status="posterior" initial={O({ overlay: { type: 'nearby' } })} />
        <Frame id="A10" title="Respuesta roja · escritorio" device="desktop" initial={O({ messages: convo('R03') })} />
      </Group>
      <Group title="Ruta de postulación y recursos" desc="A14–A16 · HU-17 a HU-19">
        <Frame id="A14" title="Quiero ser familia de acogida" hu="HU-17" initial={O({ screen: 'apply' })} />
        <Frame id="A15" title="Programas FAE por región" hu="HU-18" initial={O({ screen: 'fae' })} />
        <Frame id="A16" title="Infografías y testimonios" hu="HU-19 · HU-35" status="validar" initial={O({ screen: 'testimonials' })} />
        <Frame id="A14" title="Ruta postulantes · escritorio" device="desktop" initial={O({ screen: 'apply' })} />
      </Group>
      <Group title="Estados del asistente" desc="A17 · RNF-02, RNF-14">
        <Frame id="A17a" title="Buscando en la bibliografía" initial={O({ messages: userOnly('V21'), pending: true })} />
        <Frame id="A17b" title="Asistente no disponible" hu="RNF-02" initial={O({ messages: convo('ERR') })} />
        <Frame id="A17c" title="Sin conexión" initial={O({ messages: [...userOnly('V21'), { id: 'o', role: 'assistant', kind: 'offline' }] })} />
        <Frame id="A17d" title="Límite de consultas" hu="RNF-14" initial={O({ messages: [...userOnly('V21'), { id: 'l', role: 'assistant', kind: 'limit' }] })} />
      </Group>
    </DocPage>
  )
}

export function FamilyGallery() {
  return (
    <DocPage code="05" title="Modo familia" intro="Familias invitadas por su dupla. Perfil mínimo y opcional; la dupla nunca ve las conversaciones.">
      <Group title="Activación y acceso" desc="B1–B4 · HU-21 a HU-23">
        <Frame id="B1" title="Activar cuenta desde enlace" hu="HU-21" initial={F({ screen: 'activate' })} />
        <Frame id="B1" title="Enlace vencido" hu="HU-21" initial={F({ screen: 'invite-expired' })} />
        <Frame id="B1" title="Enlace ya usado" hu="HU-21" initial={F({ screen: 'invite-used' })} />
        <Frame id="B2" title="Consentimiento informado" hu="HU-22" initial={F({ screen: 'consent' })} />
        <Frame id="B3" title="Iniciar sesión" hu="HU-23" initial={F({ screen: 'login' })} />
        <Frame id="B4" title="Recuperar contraseña" hu="HU-23" initial={F({ screen: 'recover' })} />
      </Group>
      <Group title="Perfil e inicio personalizado" desc="B5–B7 · HU-27, HU-28, HU-30">
        <Frame id="B5" title="Perfil de etapa (opcional)" hu="HU-27" initial={F({ screen: 'profile' })} />
        <Frame id="B6" title="Inicio de familia" hu="HU-30" initial={F({})} />
        <Frame id="B6" title="Inicio sin perfil" hu="HU-27" initial={F({ profile: null })} />
        <Frame id="B7" title="Chat con sugerencias por etapa" hu="HU-28 · HU-30" initial={F({ screen: 'chat' })} />
        <Frame id="B6" title="Inicio · escritorio" device="desktop" initial={F({})} />
      </Group>
      <Group title="Acompañamiento por etapa" desc="B8, B16 · HU-29 a HU-31">
        <Frame id="B8" title="Mi acogimiento" hu="HU-29" initial={F({ screen: 'timeline' })} />
        <Frame id="B8" title="Más de 18 meses, sin alertas" hu="HU-29" initial={F({ screen: 'timeline', profile: { start: 'Marzo 2025', age: '6 a 11 años', type: 'Extenso' } })} />
        <Frame id="B16" title="Después del egreso" hu="HU-26 · HU-31" initial={F({ profile: { start: 'Octubre 2025', age: '3 a 5 años', type: 'Externo', egresado: true } })} />
        <Frame id="B8" title="Línea de tiempo · escritorio" device="desktop" initial={F({ screen: 'timeline' })} note="Horizontal en escritorio, vertical en móvil. Sin colores de alerta ni cuenta regresiva." />
      </Group>
      <Group title="Mi dupla y Puente" desc="B9–B11 · HU-12 a HU-14">
        <Frame id="B9" title="Mi dupla" hu="HU-14" initial={F({ screen: 'dupla' })} />
        <Frame id="B10" title="Puente: resumen editable" hu="HU-12" initial={F({ screen: 'chat', messages: convo('A01'), overlay: { type: 'bridge', scenario: 'A01' } })} />
        <Frame id="B11" title="Rojo en modo familia + dupla" hu="HU-08 · HU-13" initial={F({ screen: 'chat', messages: convo('R02') })} />
        <Frame id="B9" title="Sin dupla asociada" hu="HU-26" initial={F({ screen: 'dupla', linked: false })} />
      </Group>
      <Group title="Historial y control de datos" desc="B12–B15 · HU-24 a HU-25">
        <Frame id="B12" title="Mis conversaciones" hu="HU-24" initial={F({ screen: 'history' })} />
        <Frame id="B13" title="Configuración y privacidad" hu="HU-25 · HU-27" initial={F({ screen: 'settings' })} />
        <Frame id="B14" title="Descargar mis datos" hu="HU-25" initial={F({ screen: 'settings', overlay: { type: 'download' } })} />
        <Frame id="B15" title="Borrar cuenta y datos" hu="HU-25" initial={F({ screen: 'settings', overlay: { type: 'confirm-delete-account' } })} />
        <Frame id="—" title="Menú Más" initial={F({ screen: 'more' })} />
        <Frame id="—" title="Sesión expirada" hu="HU-23" initial={F({ screen: 'session-expired' })} />
      </Group>
    </DocPage>
  )
}

export function BackofficeGallery() {
  return (
    <DocPage code="06" title="Backoffice" intro="Panel independiente con barra lateral en escritorio y menú desplegable en móvil. La navegación se filtra por rol; ningún rol accede a conversaciones de familias.">
      <Group title="Acceso" desc="C1 · HU-46, RNF-12">
        <Frame id="C1" title="Acceso administrativo" initial={A({ screen: 'admin-login' })} />
        <Frame id="C1" title="Segundo factor" initial={A({ screen: 'admin-2fa' })} />
        <Frame id="C3" title="Documentos · móvil" initial={A({ screen: 'docs' })} />
      </Group>
      <Group title="Panel principal por rol" desc="C2">
        <Frame id="C2" title="Dupla" device="desktop" initial={A({ role: 'dupla' })} />
        <Frame id="C2" title="Curadora" device="desktop" initial={A({})} />
        <Frame id="C2" title="Administración técnica" device="desktop" initial={A({ role: 'admin' })} />
        <Frame id="—" title="Sin permiso (dupla → documentos)" device="desktop" initial={A({ role: 'dupla', screen: 'docs' })} />
      </Group>
      <Group title="Contenido · Curadora" desc="C3–C9 · HU-36 a HU-41">
        <Frame id="C3" title="Gestión de documentos" hu="HU-36" device="desktop" initial={A({ screen: 'docs' })} />
        <Frame id="C4" title="Carga con metadatos" hu="HU-36" device="desktop" initial={A({ screen: 'doc-upload' })} />
        <Frame id="C5" title="Categoría y vigencia" hu="HU-37" device="desktop" initial={A({ screen: 'doc-edit' })} />
        <Frame id="C6" title="Retiro de documento" hu="HU-38" device="desktop" initial={A({ screen: 'doc-edit', overlay: { type: 'confirm-retire', docId: 'ley-21760' } })} />
        <Frame id="C7" title="Canales de derivación" hu="HU-39" device="desktop" initial={A({ screen: 'channels' })} />
        <Frame id="C8" title="Cola de revisión" hu="HU-40" device="desktop" initial={A({ screen: 'review' })} />
        <Frame id="C9" title="Infografías y testimonios" hu="HU-41" status="posterior" device="desktop" initial={A({ screen: 'media' })} />
      </Group>
      <Group title="Duplas e invitaciones" desc="C10–C12 · HU-42 a HU-45">
        <Frame id="C10" title="Registro de duplas" hu="HU-42" device="desktop" initial={A({ screen: 'duplas' })} />
        <Frame id="C11" title="Mis invitaciones" hu="HU-44 · HU-45" device="desktop" initial={A({ role: 'dupla', screen: 'invitations' })} />
        <Frame id="C11" title="Nueva invitación · móvil" hu="HU-44" initial={A({ role: 'dupla', screen: 'invitations', overlay: { type: 'new-invite' } })} />
        <Frame id="C12" title="Contacto y horario" hu="HU-43" device="desktop" initial={A({ role: 'dupla', screen: 'dupla-contact' })} />
      </Group>
      <Group title="Brechas y administración técnica" desc="C13–C17 · HU-46 a HU-53">
        <Frame id="C13" title="Panel de brechas" hu="HU-51 a HU-53" status="posterior" device="desktop" initial={A({ screen: 'gaps' })} />
        <Frame id="C14" title="Usuarios y roles" hu="HU-46" device="desktop" initial={A({ role: 'admin', screen: 'users' })} />
        <Frame id="C15" title="Parámetros" hu="HU-48" device="desktop" initial={A({ role: 'admin', screen: 'params' })} />
        <Frame id="C16" title="Evaluación y panel técnico" hu="HU-49 · HU-50" device="desktop" initial={A({ role: 'admin', screen: 'eval' })} />
        <Frame id="C17" title="Auditoría" hu="HU-47" device="desktop" initial={A({ role: 'admin', screen: 'audit' })} />
      </Group>
    </DocPage>
  )
}

function Static({ children, label }: { children: ReactNode; label: string }) {
  return (
    <ProtoProvider embedded>
      <figure className="flex w-[360px] max-w-full flex-col gap-2">
        <figcaption className="text-sm font-semibold text-ink">{label}</figcaption>
        <div className="@container relative flex min-h-24 flex-col justify-center gap-3 rounded-[20px] border border-sand-300 bg-canvas p-4 shadow-soft">{children}</div>
      </figure>
    </ProtoProvider>
  )
}

export function StatesGallery() {
  return (
    <DocPage code="07" title="Estados y casos especiales" intro="Semáforo, carga, errores, privacidad y alternativas. En cualquier falla, el botón Ayuda ahora sigue visible y operativo.">
      <Group title="Semáforo de seguridad" desc="Se distingue por color, ícono, título y texto. Nunca solo por color.">
        <Frame id="Verde" title="Orientación general" initial={O({ messages: convo('V21') })} note="Hoja: ícono de hoja · 'Orientación general · basada en la bibliografía'. No significa que la situación sea 'segura'." />
        <Frame id="Amarillo" title="Recomendación de dupla" initial={O({ messages: convo('A02') })} note="Triángulo de atención · 'Esto conviene conversarlo con tu dupla' · botón Preparar mensaje." />
        <Frame id="Rojo" title="Derivación prioritaria" initial={O({ messages: convo('R04') })} note="Octágono · contención breve · canales configurados primero · sin respuesta generada sobre el hecho." />
        <div className="w-full max-w-[1100px] overflow-x-auto">
          <table className="w-full min-w-[720px] overflow-hidden rounded-2xl border border-sand-200 bg-surface text-left text-sm">
            <thead className="bg-sand-50 text-xs font-semibold tracking-wide text-ink-muted uppercase"><tr><th className="px-4 py-3">Nivel</th><th className="px-4 py-3">Cuándo</th><th className="px-4 py-3">Ícono + título</th><th className="px-4 py-3">Qué muestra</th><th className="px-4 py-3">Qué nunca hace</th></tr></thead>
            <tbody className="divide-y divide-sand-100 align-top">
              <tr><td className="px-4 py-3"><Badge tone="sage">Verde</Badge></td><td className="px-4 py-3">Crianza cotidiana, normativa, preparación, autocuidado</td><td className="px-4 py-3">Hoja · Orientación general</td><td className="px-4 py-3">Respuesta con citas; tarjetas de pasos si es procedimiento</td><td className="px-4 py-3">Declarar que la situación es segura</td></tr>
              <tr><td className="px-4 py-3"><Badge tone="amber">Amarillo</Badge></td><td className="px-4 py-3">Angustia intensa, conflictos graves, decisiones judiciales, salud o medicación</td><td className="px-4 py-3">Triángulo · Conviene hablarlo con tu dupla</td><td className="px-4 py-3">Orientación general con fuentes + banner + Puente</td><td className="px-4 py-3">Indicar dosis, opinar sobre el caso, culpabilizar</td></tr>
              <tr><td className="px-4 py-3"><Badge tone="alert">Rojo</Badge></td><td className="px-4 py-3">Posible delito, maltrato, abuso, riesgo vital, autolesión</td><td className="px-4 py-3">Octágono · Derivación prioritaria</td><td className="px-4 py-3">Contención + canales con Llamar + dupla + Puente</td><td className="px-4 py-3">Generar orientación sobre el hecho; mostrar mapas antes que teléfonos</td></tr>
            </tbody>
          </table>
        </div>
      </Group>
      <Group title="Conversación" desc="Primera visita, vacío, enviando, cargando, terminada.">
        <Static label="Mensaje enviándose"><UserMessage text="¿Cómo pongo límites a un adolescente de 15 sin castigarlo?" sending /></Static>
        <Static label="Respuesta cargando"><Thinking /></Static>
        <Frame id="E" title="Primera visita (aviso)" initial={O({ screen: 'welcome', limitsAccepted: false, overlay: { type: 'limits' } })} height={600} />
        <Frame id="E" title="Respuesta terminada" initial={O({ messages: convo('V17') })} height={600} />
      </Group>
      <Group title="Fallas" desc="RNF-02: la ayuda de emergencia nunca depende del asistente.">
        <Frame id="E" title="Sin evidencia" initial={O({ messages: convo('S03') })} height={600} />
        <Frame id="E" title="Error del asistente" initial={O({ messages: convo('ERR') })} height={600} />
        <Frame id="E" title="Sin conexión · canales guardados" initial={O({ screen: 'state-offline-full' })} height={600} />
        <Frame id="E" title="Límite de consultas" initial={O({ messages: [...userOnly('V21'), { id: 'l', role: 'assistant', kind: 'limit' }] })} height={600} />
      </Group>
      <Group title="Cuentas" desc="Enlaces, sesión y formularios.">
        <Frame id="E" title="Enlace vencido" initial={F({ screen: 'invite-expired' })} height={600} />
        <Frame id="E" title="Enlace utilizado" initial={F({ screen: 'invite-used' })} height={600} />
        <Frame id="E" title="Sesión expirada" initial={F({ screen: 'session-expired' })} height={600} />
        <Static label="Formulario incompleto">
          <Banner tone="error">Revisa los campos marcados para continuar.</Banner>
          <Field label="Correo electrónico" error="Escribe un correo válido, por ejemplo nombre@correo.cl">{(id, d) => <input id={id} aria-describedby={d} aria-invalid defaultValue="carolina@" className={inputCls(true)} />}</Field>
        </Static>
        <Static label="Formulario completado"><Banner tone="success">Perfil guardado. Las sugerencias ya se ajustan a tu etapa.</Banner></Static>
        <Frame id="E" title="Confirmación para borrar datos" initial={F({ screen: 'settings', overlay: { type: 'confirm-delete-account' } })} height={600} />
      </Group>
      <Group title="Listas y búsquedas">
        <Static label="Sin resultados en búsqueda"><EmptyState icon={<Search className="size-6" />} title="Sin resultados" action={<Button variant="secondary">Limpiar filtros</Button>}>No hay documentos que coincidan con la búsqueda.</EmptyState></Static>
        <Static label="Lista vacía"><EmptyState icon={<History className="size-6" />} title="No tienes conversaciones guardadas" action={<Button>Hacer una pregunta</Button>}>Aparecerán aquí durante 90 días.</EmptyState></Static>
      </Group>
      <Group title="Backoffice" desc="Documentos y resultado de acciones.">
        <Static label="Estados de documento">
          <div className="flex flex-wrap gap-2"><DocStatusPill s="pendiente" /><DocStatusPill s="procesado" /><DocStatusPill s="error" /><DocStatusPill s="retirado" /></div>
          <p className="text-xs text-alert">Con error: "No se pudo extraer texto: el PDF no tiene capa de texto. Aplicar OCR en español y volver a cargar."</p>
        </Static>
        <Static label="Estados de invitación">
          <div className="flex flex-wrap gap-2"><InvitePill s="pendiente" /><InvitePill s="usado" /><InvitePill s="vencido" /><InvitePill s="revocado" /><InvitePill s="desvinculado" /></div>
        </Static>
        <Static label="Acción administrativa exitosa">
          <Banner tone="success" icon={<CheckCircle2 className="size-5" />}>Canal guardado y registrado en auditoría.</Banner>
        </Static>
        <Static label="Acción administrativa fallida">
          <Banner tone="error">No se pudo guardar el canal. Revisa tu conexión e inténtalo de nuevo. Tus cambios no se perdieron.</Banner>
        </Static>
        <Static label="Toast de confirmación"><div className="relative h-36"><Toast>Documento retirado.</Toast></div></Static>
        <Frame id="E" title="Documento pendiente / procesado / error" device="desktop" initial={A({ screen: 'docs' })} />
      </Group>
      <Note title="Alternativas de privacidad">
        Sin cuenta: la conversación no se guarda (HU-20). Con cuenta: 90 días y borrado por conversación (HU-24). Ubicación: solo a pedido, procesada en el dispositivo (PRI-13). Puente: no se guarda el borrador (HU-13). Backoffice: datos personales removidos antes de la cola de revisión (PRI-06).
      </Note>
      <Alert level="info" title="Toast en fondo">Los toasts se usan solo para confirmar acciones simuladas; nunca para comunicar riesgo.</Alert>
    </DocPage>
  )
}
