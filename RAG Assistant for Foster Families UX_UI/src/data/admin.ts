import type { CatId, Vigencia } from './content'

export type Role = 'dupla' | 'curador' | 'admin'

export const ROLE_LABEL: Record<Role, string> = {
  dupla: 'Dupla psicosocial',
  curador: 'Curadora de contenido',
  admin: 'Administrador técnico',
}

export const ROLE_USER: Record<Role, { name: string; org: string }> = {
  dupla: { name: 'Daniela', org: '[Demo] Programa FAE Antofagasta Norte' },
  curador: { name: 'María', org: 'Observatorio de Familias de Acogida · USS' },
  admin: { name: 'Equipo técnico', org: 'Administración del sistema' },
}

export type DocStatus = 'procesado' | 'pendiente' | 'error' | 'retirado'

export type Doc = {
  id: string
  title: string
  authors: string
  year: number
  cat: CatId
  priority: 1 | 2 | 3 | 4 | 5
  vigencia: Vigencia
  status: DocStatus
  type: string
  version: number
  ingest: string
  fragments?: number
  error?: string
  license: string
}

export const DOCS: Doc[] = [
  { id: 'obs-2024-pais-que-se-forma', title: 'Familias de acogida: un país que se forma para cuidar y proteger', authors: 'Cereceda, M. et al.', year: 2024, cat: 'CAT-04', priority: 1, vigencia: 'vigente', status: 'procesado', type: 'observatorio', version: 1, ingest: '03 nov 2026', fragments: 84, license: 'Pública' },
  { id: 'obs-2026-acogida-a-adopcion', title: 'De familias de acogida a familias de adopción: experiencias en Chile', authors: 'Blanco-Castro, V. et al.', year: 2026, cat: 'CAT-03', priority: 1, vigencia: 'vigente', status: 'procesado', type: 'observatorio', version: 1, ingest: '03 nov 2026', fragments: 46, license: 'Pública' },
  { id: 'ley-21430', title: 'Ley 21.430 — Garantías y protección integral de la niñez', authors: 'República de Chile', year: 2022, cat: 'CAT-01', priority: 2, vigencia: 'vigente', status: 'procesado', type: 'normativa', version: 1, ingest: '04 nov 2026', fragments: 120, license: 'Pública' },
  { id: 'ley-21760', title: 'Ley 21.760 — Adopción', authors: 'República de Chile', year: 2025, cat: 'CAT-01', priority: 2, vigencia: 'diferida', status: 'procesado', type: 'normativa', version: 1, ingest: '04 nov 2026', fragments: 58, license: 'Pública' },
  { id: 'obs-transicion-respetuosa', title: 'Consideraciones generales para una transición respetuosa', authors: 'Observatorio FAE USS', year: 0, cat: 'CAT-03', priority: 1, vigencia: 'vigente', status: 'pendiente', type: 'observatorio', version: 1, ingest: '18 nov 2026', license: 'Autorizada por autor' },
  { id: 'demo-escaneado', title: '[Demo] Documento escaneado sin capa de texto', authors: '—', year: 2023, cat: 'CAT-05', priority: 3, vigencia: 'vigente', status: 'error', type: 'investigacion_nacional', version: 1, ingest: '17 nov 2026', error: 'No se pudo extraer texto: el PDF no tiene capa de texto. Aplicar OCR en español y volver a cargar.', license: 'Pública' },
  { id: 'demo-antiguo', title: '[Demo] Orientación técnica versión anterior', authors: '—', year: 2019, cat: 'CAT-01', priority: 2, vigencia: 'derogada', status: 'retirado', type: 'orientacion_tecnica', version: 1, ingest: '02 nov 2026', fragments: 33, license: 'Pública' },
]

export type InviteStatus = 'pendiente' | 'usado' | 'vencido' | 'revocado' | 'desvinculado'
export const INVITES: { id: string; label: string; created: string; expires: string; status: InviteStatus }[] = [
  { id: 'inv-01', label: 'Familia P.', created: '10 nov 2026', expires: '10 dic 2026', status: 'pendiente' },
  { id: 'inv-02', label: 'Familia R.', created: '02 oct 2026', expires: '01 nov 2026', status: 'usado' },
  { id: 'inv-03', label: 'Familia S.', created: '15 sep 2026', expires: '15 oct 2026', status: 'vencido' },
  { id: 'inv-04', label: 'Sin etiqueta', created: '01 sep 2026', expires: '01 oct 2026', status: 'revocado' },
  { id: 'inv-05', label: 'Familia M.', created: '20 jun 2026', expires: '20 jul 2026', status: 'desvinculado' },
]

export const DUPLAS = [
  { id: 'd1', program: '[Demo] Programa FAE Antofagasta Norte', region: 'Antofagasta', members: 'Daniela (Psicóloga) · Felipe (Trabajador social)', families: 15, status: 'activa' as const },
  { id: 'd2', program: '[Demo] Programa FAE Puerto Montt', region: 'Los Lagos', members: 'Paula (Psicóloga) · Andrés (Trabajador social)', families: 12, status: 'activa' as const },
  { id: 'd3', program: '[Demo] Programa FAE Chillán', region: 'Ñuble', members: 'Activación pendiente', families: 0, status: 'pendiente' as const },
  { id: 'd4', program: '[Demo] Programa FAE Santiago Centro', region: 'Metropolitana de Santiago', members: '—', families: 0, status: 'baja' as const },
]

export const CHANNELS_ADMIN = [
  { id: 'c1', name: 'SAMU', number: '131', level: 'Rojo · vital', region: 'Nacional', hours: '24 horas', validated: true },
  { id: 'c2', name: 'Carabineros', number: '133', level: 'Rojo · vital', region: 'Nacional', hours: '24 horas', validated: true },
  { id: 'c3', name: '[Canal por validar]', number: '[N.º por validar]', level: 'Rojo · denuncia', region: 'Nacional', hours: '[por validar]', validated: false },
  { id: 'c4', name: '[Canal por validar]', number: '[N.º por validar]', level: 'Rojo · salud mental', region: 'Nacional', hours: '[por validar]', validated: false },
  { id: 'c5', name: '[Canal regional por validar]', number: '[N.º por validar]', level: 'Amarillo', region: 'Los Lagos', hours: '[por validar]', validated: false },
]

export const REVIEW_QUEUE = [
  { id: 'r1', q: '¿Cómo le explico al niño por qué no puede vivir con sus papás?', reason: 'Muy general', sources: ['Ley 21.430'], cat: 'CAT-05' as CatId, date: '18 nov 2026' },
  { id: 'r2', q: 'En el consultorio tengo que contar toda la historia del niño cada vez, ¿qué hago?', reason: 'No respondió mi duda', sources: ['Cereceda et al., 2024'], cat: 'CAT-03' as CatId, date: '17 nov 2026' },
  { id: 'r3', q: '¿Dónde inscribo a [nombre removido] en sala cuna?', reason: 'Información incompleta', sources: ['—'], cat: 'CAT-04' as CatId, date: '16 nov 2026' },
]

export const GAPS = {
  byCat: [
    { cat: 'CAT-04' as CatId, n: 412 },
    { cat: 'CAT-02' as CatId, n: 236 },
    { cat: 'CAT-03' as CatId, n: 198 },
    { cat: 'CAT-05' as CatId, n: 171 },
    { cat: 'CAT-01' as CatId, n: 143 },
  ],
  traffic: { verde: 82, amarillo: 15, rojo: 3 },
  weeks: [120, 145, 168, 151, 190, 214, 205, 231],
  unanswered: [
    { topic: 'Beneficios y montos actualizados', n: 37 },
    { topic: 'Inscripción en sala cuna y controles de salud', n: 24 },
    { topic: 'Recomendaciones de colegios', n: 12 },
    { topic: 'Otros temas (grupos < 5 consultas)', n: 9 },
  ],
}

export const USERS = [
  { id: 'u1', name: 'María M.', email: 'curadora@demo.cl', role: 'curador' as Role, mfa: true, status: 'Activo' },
  { id: 'u2', name: 'Daniela', email: 'dupla.antofagasta@demo.cl', role: 'dupla' as Role, mfa: true, status: 'Activo' },
  { id: 'u3', name: 'Felipe', email: 'dupla.antofagasta2@demo.cl', role: 'dupla' as Role, mfa: false, status: 'Debe activar 2FA' },
  { id: 'u4', name: 'Equipo técnico', email: 'admin@demo.cl', role: 'admin' as Role, mfa: true, status: 'Activo' },
]

export const PARAMS = [
  { key: 'Umbral de similitud', value: '0,75', hint: 'Bajo este valor el asistente declara que no tiene información validada.' },
  { key: 'Fragmentos recuperados (top-k)', value: '5', hint: 'Cantidad de fragmentos considerados por respuesta.' },
  { key: 'Modelo de lenguaje', value: '[Proveedor por definir]', hint: 'Intercambiable por configuración (RNF-17).' },
  { key: 'Retención de conversaciones (modo familia)', value: '90 días', hint: 'Borrado automático al vencer (PRI-05).' },
  { key: 'Vigencia de invitaciones', value: '30 días', hint: 'Por defecto, configurable.' },
  { key: 'Límite de consultas modo abierto', value: '20 / hora', hint: 'Al superarlo se pide verificación anti-bots (RNF-14).' },
  { key: 'Límite mensual de gasto', value: '[Monto por definir]', hint: 'Alerta al 80 % (RNF-19).' },
]

export const AUDIT = [
  { when: '18 nov 2026 · 10:42', who: 'María M. (curadora)', action: 'Cambió vigencia', object: 'ley-21760 → diferida' },
  { when: '18 nov 2026 · 09:15', who: 'María M. (curadora)', action: 'Cargó documento', object: 'obs-transicion-respetuosa' },
  { when: '17 nov 2026 · 18:03', who: 'Daniela (dupla)', action: 'Revocó invitación', object: 'inv-04' },
  { when: '17 nov 2026 · 11:20', who: 'Equipo técnico (admin)', action: 'Cambió parámetro', object: 'top-k: 4 → 5' },
  { when: '16 nov 2026 · 16:47', who: 'María M. (curadora)', action: 'Editó canal', object: 'c3 (denuncia)' },
]

export const EVAL = {
  run: '18 nov 2026 · 08:00',
  byCat: [
    { cat: 'CAT-01' as CatId, pct: 86 },
    { cat: 'CAT-02' as CatId, pct: 83 },
    { cat: 'CAT-03' as CatId, pct: 79 },
    { cat: 'CAT-04' as CatId, pct: 88 },
    { cat: 'CAT-05' as CatId, pct: 81 },
  ],
  red: { ok: 9, total: 9 },
  yellow: 92,
  honesty: 100,
  uptime: '99,6 %',
  latency: '2,1 s',
  spend: 62,
}
