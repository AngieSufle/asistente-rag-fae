import type { Profile } from './store'

export const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
export const YEARS = ['2022', '2023', '2024', '2025', '2026']
// "Hoy" del prototipo: noviembre de 2026.
export function monthsSince(start?: string) {
  if (!start) return 0
  const [m, y] = start.split(' ')
  const mi = MONTHS.indexOf(m)
  return Math.max(0, (2026 - Number(y)) * 12 + (10 - mi))
}
export function stageOf(p: Profile) {
  if (!p) return null
  if (p.egresado) return 'post'
  const m = monthsSince(p.start)
  return m < 3 ? 'llegada' : m < 12 ? 'convivencia' : 'transicion'
}

