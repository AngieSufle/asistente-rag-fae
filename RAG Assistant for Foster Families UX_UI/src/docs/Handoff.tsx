import { Check, AlertTriangle } from 'lucide-react'
import { DocPage, Group, Note, STATUS_META, type Status } from './Frame'
import { Badge, Card, Table } from '../ds/ui'
import { COLOR_GROUPS, BREAKPOINTS } from './tokens'

type Row = [id: string, name: string, hu: string, p: number, s: Status, comps: string]
const SCREENS: Row[] = [
  ['A1', 'Bienvenida', 'HU-16', 2, 'esencial', 'Brand, Button, Card'],
  ['A2', 'Aviso de límites', 'HU-11', 1, 'validar', 'Sheet, Alert rojo'],
  ['A3', 'Chat vacío + temas sugeridos', 'HU-06', 1, 'esencial', 'EmptyChat, Composer, Badge'],
  ['A4', 'Conversación iniciada', 'HU-01, HU-05', 1, 'esencial', 'UserMessage, AssistantMessage'],
  ['A5', 'Respuesta con citas', 'HU-02', 1, 'esencial', 'CitationChip, MessageActions'],
  ['A6', 'Tarjetas de pasos', 'HU-32, HU-35', 2, 'esencial', 'StepCards, infografía'],
  ['A7', 'Detalle de fuente', 'HU-02, HU-04', 1, 'esencial', 'Sheet, Badge vigencia'],
  ['A8', 'Sin información validada', 'HU-03', 1, 'esencial', 'Bubble sin evidencia'],
  ['A9', 'Respuesta amarilla', 'HU-09', 1, 'esencial', 'Banner amarillo, Button'],
  ['A10', 'Respuesta roja', 'HU-08', 1, 'validar', 'ChannelRow, DuplaMini'],
  ['A11', 'Ayuda ahora', 'HU-10', 1, 'validar', 'HelpNowButton, Sheet'],
  ['A12', 'Canales por región', 'HU-10', 6, 'posterior', 'Select, ChannelRow'],
  ['A13', 'Urgencias cercanas', 'HU-54', 6, 'posterior', 'Location note, lista 3'],
  ['A14', 'Quiero ser familia de acogida', 'HU-17', 2, 'esencial', 'StepCards, details'],
  ['A15', 'Programas FAE por región', 'HU-18', 2, 'validar', 'Select, EmptyState'],
  ['A16', 'Infografías y testimonios', 'HU-19, HU-35', 6, 'validar', 'Card'],
  ['A17', 'Carga, error, sin conexión, límite', 'RNF-02, RNF-14', 1, 'esencial', 'Thinking, Bubble'],
  ['B1', 'Activación desde enlace', 'HU-21', 3, 'esencial', 'Field, Password'],
  ['B2', 'Consentimiento informado', 'HU-22', 3, 'validar', 'Checkbox, details'],
  ['B3', 'Iniciar sesión', 'HU-23', 3, 'esencial', 'Field'],
  ['B4', 'Recuperar contraseña', 'HU-23', 3, 'esencial', 'Field'],
  ['B5', 'Perfil opcional', 'HU-27', 4, 'esencial', 'Radio, Select'],
  ['B6', 'Inicio de familia', 'HU-30', 4, 'esencial', 'Card de etapa'],
  ['B7', 'Chat con sugerencias por etapa', 'HU-28, HU-30', 4, 'esencial', 'EmptyChat'],
  ['B8', 'Mi acogimiento', 'HU-29', 4, 'esencial', 'Timeline'],
  ['B9', 'Mi dupla', 'HU-14', 3, 'esencial', 'Contact card'],
  ['B10', 'Puente: resumen editable', 'HU-12', 3, 'esencial', 'Sheet, textarea, contador'],
  ['B11', 'Compartir WhatsApp / correo / copiar', 'HU-13', 3, 'esencial', 'Button'],
  ['B12', 'Historial', 'HU-24', 3, 'esencial', 'Lista, EmptyState'],
  ['B13', 'Configuración y privacidad', 'HU-25, HU-27', 3, 'esencial', 'Radio tamaño de texto'],
  ['B14', 'Descargar datos', 'HU-25', 3, 'esencial', 'Sheet'],
  ['B15', 'Borrar cuenta y datos', 'HU-25', 3, 'esencial', 'Sheet confirmación doble'],
  ['B16', 'Post-egreso', 'HU-26, HU-31', 4, 'esencial', 'Card'],
  ['C1', 'Acceso + 2FA', 'HU-46, RNF-12', 5, 'esencial', 'Field'],
  ['C2', 'Panel por rol', '—', 5, 'esencial', 'Stat'],
  ['C3', 'Documentos', 'HU-36', 5, 'esencial', 'Table, filtros, Pagination'],
  ['C4', 'Carga con metadatos', 'HU-36', 5, 'esencial', 'Field, Select, Banner error'],
  ['C5', 'Categoría y vigencia', 'HU-37', 5, 'esencial', 'Select'],
  ['C6', 'Retiro y reemplazo', 'HU-38', 5, 'esencial', 'Sheet confirmación'],
  ['C7', 'Canales de derivación', 'HU-39', 5, 'validar', 'Table + panel edición'],
  ['C8', 'Cola de revisión', 'HU-40', 5, 'esencial', 'Card, Select acción'],
  ['C9', 'Infografías y testimonios', 'HU-41', 6, 'posterior', 'Card, Checkbox confirmación'],
  ['C10', 'Registro de duplas', 'HU-42', 5, 'esencial', 'Table, formulario'],
  ['C11', 'Invitaciones', 'HU-44, HU-45', 3, 'esencial', 'Lista, InvitePill'],
  ['C12', 'Contacto y horario', 'HU-43', 3, 'esencial', 'Field, vista previa'],
  ['C13', 'Panel de brechas', 'HU-51 a HU-53', 6, 'posterior', 'Barras, CSV'],
  ['C14', 'Usuarios y roles', 'HU-46', 5, 'esencial', 'Table'],
  ['C15', 'Parámetros', 'HU-48', 5, 'esencial', 'Field'],
  ['C16', 'Evaluación y panel técnico', 'HU-49, HU-50', 6, 'posterior', 'Stat, barras'],
  ['C17', 'Auditoría', 'HU-47', 5, 'esencial', 'Table solo lectura'],
]

const COMPONENTS: [string, string, string, string][] = [
  ['Button', 'src/ds/ui.tsx', 'primary · secondary · soft · ghost · danger · help · sm/md/lg', 'Mín. 44 px (md). aria-busy en loading.'],
  ['HelpNowButton', 'src/ds/ui.tsx', 'normal · hover · focus · compact', 'aria-haspopup="dialog". Siempre en barra superior.'],
  ['Field / Select / Checkbox / Radio', 'src/ds/ui.tsx', 'normal · hover · focus · disabled · error', 'label asociado, aria-describedby para ayuda/error, 16 px.'],
  ['Alert (semáforo)', 'src/ds/ui.tsx', 'verde · amarillo · rojo · info', 'role="alert" solo en rojo. Ícono + título + texto.'],
  ['Banner / Toast', 'src/ds/ui.tsx', 'info · success · warning · error', 'role="status". El toast nunca comunica riesgo.'],
  ['Sheet', 'src/ds/ui.tsx', 'bottom (móvil) · centrado (≥768)', 'role="dialog", aria-modal, Escape, foco al abrir.'],
  ['Table / Pagination', 'src/ds/ui.tsx', '—', 'caption oculto, th scope. En móvil se reemplaza por tarjetas.'],
  ['EmptyState / Spinner / Skeleton', 'src/ds/ui.tsx', '—', 'Spinner con role="status".'],
  ['Composer', 'src/proto/chat.tsx', 'vacío · escrito · dictando · deshabilitado', 'Enter envía, Shift+Enter salto. Micrófono con aria-pressed.'],
  ['UserMessage / AssistantMessage', 'src/proto/chat.tsx', 'verde · amarillo · rojo · sin evidencia · fuera de dominio · error · sin conexión · límite', 'Área con aria-live="polite".'],
  ['CitationChip', 'src/proto/chat.tsx', 'vigente · diferida · derogada', 'aria-label con título completo.'],
  ['StepCards', 'src/proto/chat.tsx', '1–6 pasos · 1 o 2 columnas', 'Lista ordenada; "Paso n" para lector de pantalla.'],
  ['ChannelRow / NationalChannels', 'src/proto/chat.tsx', 'vital · denuncia · salud mental · regional · por validar', 'Botón Llamar deshabilitado si el canal no está validado.'],
  ['Thinking', 'src/proto/chat.tsx', '—', '"Buscando en la bibliografía…". Respeta prefers-reduced-motion.'],
  ['Timeline', 'src/proto/family.tsx', 'vertical · horizontal (≥896)', 'aria-current="step" en la etapa actual.'],
  ['DocStatusPill / InvitePill', 'src/proto/admin.tsx', 'pendiente · procesado · error · retirado / pendiente · usado · vencido · revocado · desvinculado', 'Texto + ícono, no solo color.'],
]

const CHECKS: [string, string][] = [
  ['¿Se puede usar el asistente sin cuenta?', 'Sí. Bienvenida → aviso → chat. No se piden datos (HU-16).'],
  ['¿"Ayuda ahora" está siempre visible?', 'Sí. Barra superior en las tres áreas, incluso en bienvenida, autenticación y fallas; panel lateral adicional ≥1280 px.'],
  ['¿Una persona mayor identifica las acciones principales?', 'Botones de 44–56 px con texto, una acción primaria por pantalla, tamaño de texto ajustable y "Escuchar".'],
  ['¿Las respuestas se entienden sin conocimientos técnicos?', 'Frases cortas, glosario desplegable, sin términos como RAG o base vectorial fuera del panel técnico.'],
  ['¿Las fuentes son fáciles de consultar?', 'Chips tocables al final de cada idea y de cada paso → hoja con título, autor, año, extracto, vigencia y enlace.'],
  ['¿Los casos rojos muestran la ayuda humana primero?', 'Sí. Sin "Buscando…", contención de 2 frases y canales con Llamar antes de cualquier otro contenido.'],
  ['¿Amarillo y rojo se distinguen sin color?', 'Triángulo vs. octágono, títulos distintos y textos explícitos.'],
  ['¿Se puede preparar y editar un mensaje para la dupla?', 'Sí. Borrador editable, contador de 120 palabras, aviso de privacidad, detección simulada de RUT.'],
  ['¿El registro evita datos innecesarios?', 'Solo correo y contraseña; perfil de 3 preguntas opcional con "Omitir por ahora".'],
  ['¿Los usuarios controlan sus datos?', 'Historial borrable, descarga, borrado de cuenta con doble confirmación, edición del perfil.'],
  ['¿Se respetan los permisos por rol?', 'Navegación filtrada y pantalla "Sin permiso". Ningún rol ve conversaciones.'],
  ['¿Funcionan los flujos principales?', 'Los 8 flujos se pueden recorrer en 08 con seguimiento de pasos.'],
  ['¿Es utilizable a 360 px sin desplazamiento horizontal?', 'Sí. Tablas se convierten en tarjetas en móvil; textos con salto de línea; marcos de 360 px en todas las galerías.'],
  ['¿Los componentes son consistentes?', 'Todas las pantallas usan los componentes de 03 y los mismos tokens.'],
  ['¿Está organizado para implementarse?', 'Inventario con HU, tokens CSS, componentes, reglas de comportamiento y código de referencia en React + Tailwind.'],
]

export function Handoff() {
  return (
    <DocPage code="09" title="Handoff para desarrollo" intro="Especificaciones para implementar sin rediseñar. El prototipo está construido con React 19 + Tailwind CSS v4: los componentes de src/ds y src/proto sirven como referencia directa de estructura, estados y accesibilidad. El backend, el modelo y los datos reales quedan fuera de este alcance.">
      <Group title="Inventario de pantallas y trazabilidad" desc="Prioridad: 1 Núcleo seguro · 2 Accesible · 3 Cuentas y Puente · 4 Etapa · 5 Backoffice · 6 Adicionales.">
        <div className="w-full">
          <Table head={['ID', 'Pantalla', 'Historias', 'Prioridad', 'Estado', 'Componentes']} caption="Inventario">
            {SCREENS.map(([id, n, hu, p, s, c]) => (
              <tr key={id}>
                <td className="px-4 py-2.5 font-mono text-xs font-semibold">{id}</td>
                <td className="px-4 py-2.5 font-medium text-ink">{n}</td>
                <td className="px-4 py-2.5 text-ink-soft">{hu}</td>
                <td className="px-4 py-2.5"><Badge tone="outline">P{p}</Badge></td>
                <td className="px-4 py-2.5"><Badge tone={STATUS_META[s].tone}>{STATUS_META[s].label}</Badge></td>
                <td className="px-4 py-2.5 text-xs text-ink-muted">{c}</td>
              </tr>
            ))}
          </Table>
        </div>
      </Group>

      <Group title="Tokens (CSS)" desc="Definidos en src/index.css con @theme de Tailwind v4. Se usan como clases (bg-petrol-600) o variables (var(--color-petrol-600)).">
        <div className="grid w-full gap-4 lg:grid-cols-2">
          <pre className="overflow-x-auto rounded-2xl bg-ink p-5 text-xs leading-relaxed text-sand-100">
{`@theme {
  --font-sans: 'Inter', ui-sans-serif, system-ui;
${COLOR_GROUPS.flatMap((g) => g.tokens).map((t) => `  --color-${t.token}: ${t.hex};`).join('\n')}
  --radius-card: 16px;
  --radius-control: 12px;
  --shadow-soft: 0 1px 2px rgb(29 42 48/.06), 0 2px 8px rgb(29 42 48/.05);
  --shadow-raised: 0 4px 12px rgb(29 42 48/.08), 0 12px 32px rgb(29 42 48/.08);
}`}
          </pre>
          <div className="flex flex-col gap-3">
            <Note title="Responsive (consultas de contenedor)">
              <ul className="mt-1 flex flex-col gap-1.5">{BREAKPOINTS.map((b) => <li key={b.name}><b className="font-mono text-xs text-ink">{b.name}</b> — {b.rule}</li>)}</ul>
            </Note>
            <Note title="Tipografía">Inter 400/500/600/700 vía Google Fonts. Respuestas y campos 16 px / 1,6. Títulos 600. Sin texto informativo bajo 12 px.</Note>
          </div>
        </div>
      </Group>

      <Group title="Componentes" desc="Nombre, ubicación en el código de referencia, variantes y notas de accesibilidad.">
        <div className="w-full">
          <Table head={['Componente', 'Archivo', 'Variantes / estados', 'Accesibilidad']} caption="Componentes">
            {COMPONENTS.map(([n, f, v, a]) => <tr key={n}><td className="px-4 py-2.5 font-semibold text-ink">{n}</td><td className="px-4 py-2.5 font-mono text-xs text-ink-muted">{f}</td><td className="px-4 py-2.5 text-ink-soft">{v}</td><td className="px-4 py-2.5 text-ink-soft">{a}</td></tr>)}
          </Table>
        </div>
      </Group>

      <Group title="Reglas de comportamiento" className="grid! w-full grid-cols-1 gap-4! lg:grid-cols-2">
        <Note title="Semáforo">El clasificador corre antes de todo, considera la conversación completa y ante la duda elige el nivel más alto. Rojo: no se llama al recuperador, no se muestra "Buscando…", se renderizan los canales configurados (nunca texto generado). Amarillo: respuesta con fuentes + banner + Puente. Verde: respuesta con fuentes; formato pasos si es procedimiento.</Note>
        <Note title="Respuesta y streaming">Mostrar "Buscando en la bibliografía…" hasta el primer token (meta &lt; 3 s). Citas al final de cada idea. Si ningún fragmento supera el umbral, mostrar el mensaje sin evidencia y registrar anónimamente para brechas. Acciones: Escuchar (speechSynthesis es-CL), Me sirvió, No me sirvió (motivo opcional).</Note>
        <Note title="Puente a la dupla">Borrador ≤ 120 palabras con qué, cuándo, qué se hizo, qué se necesita. Bloquear envío si supera 120. Advertir datos identificatorios. Con dupla: Copiar, wa.me con número, mailto con destinatario. Sin dupla: Copiar + canales. Nunca se envía desde el sistema ni se guarda el borrador.</Note>
        <Note title="Ubicación">Solo al tocar "Ver canales de mi zona" o "Ver ayuda cercana". Cálculo en el navegador; ninguna petición con coordenadas. Alternativa manual región/comuna. Máx. 3 urgencias con distancia, horario y "Cómo llegar" (solo destino). Programas FAE: por región, nunca GPS. Teléfonos nacionales siempre arriba.</Note>
        <Note title="Cuentas y privacidad">Invitación de un solo uso (30 días). Consentimiento con versión y fecha. Perfil: mes/año, tramo de edad, tipo — nunca nombre, RUT, fecha de nacimiento ni ubicación del NNA. Conversaciones 90 días. Modo abierto: sin persistencia. Backoffice: 2FA, sesión 30 min, sin acceso a conversaciones.</Note>
        <Note title="Fallas">Si el proveedor del modelo cae: mensaje "El asistente no está disponible" + canales operativos (RNF-02). Sin conexión: aviso + canales en caché. Límite de consultas: aviso amable + verificación anti-bots. La barra superior con Ayuda ahora nunca depende de la API.</Note>
      </Group>

      <Group title="Checklist de calidad (sección 19)">
        <div className="grid w-full gap-2 lg:grid-cols-2">
          {CHECKS.map(([q, a]) => <Card key={q} className="flex gap-3 p-4"><Check className="mt-0.5 size-5 shrink-0 text-sage-600" aria-hidden /><div><p className="text-[15px] font-semibold text-ink">{q}</p><p className="text-sm text-ink-soft">{a}</p></div></Card>)}
        </div>
      </Group>

      <Group title="Pendientes y validaciones con la contraparte">
        <ul className="grid w-full gap-2 lg:grid-cols-2">
          {[
            'Canales de denuncia, salud mental y regionales: números y horarios validados por el Observatorio (S-06).',
            'Textos finales: aviso de límites, contención roja, banner amarillo, sin evidencia (guía §7).',
            'Texto legal del consentimiento informado y canal para derechos ARCO+ (Ley 21.719).',
            'Manual de marca USS / Observatorio: logotipo, colores y tipografía oficiales.',
            'Infografías y testimonios reales con autorización y texto alternativo.',
            'Listado de programas FAE por región y contacto público.',
            'Las 10 preguntas más frecuentes de las familias para temas sugeridos.',
            'Prueba de usabilidad con personas como Rosa (conexión lenta, lectura en voz alta) antes de cerrar la fidelidad.',
          ].map((t) => <li key={t} className="flex gap-2 rounded-xl border border-amber-line bg-amber-soft p-3 text-sm text-ink"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-ink" aria-hidden />{t}</li>)}
        </ul>
      </Group>
    </DocPage>
  )
}
