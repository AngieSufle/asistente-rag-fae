// Convierte el texto que devuelve el asistente (negritas, listas numeradas, citas [n]) en bloques
// que se dibujan con los componentes del sistema de diseño.
export type Inline = { k: 't'; s: string } | { k: 'b'; s: string } | { k: 'c'; n: number }
export type Block = { k: 'p'; i: Inline[] } | { k: 'ul'; items: Inline[][] } | { k: 'steps'; items: Inline[][] }

export function parseInline(s: string): Inline[] {
  const out: Inline[] = []
  const re = /\*\*(.+?)\*\*|\[(\d+(?:\s*[,;]\s*\d+)*)\]/g
  let last = 0
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push({ k: 't', s: s.slice(last, m.index) })
    if (m[1] !== undefined) out.push({ k: 'b', s: m[1] })
    else for (const n of m[2].split(/[,;]/)) out.push({ k: 'c', n: Number(n.trim()) })
    last = m.index + m[0].length
  }
  if (last < s.length) out.push({ k: 't', s: s.slice(last) })
  return out
}

export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const step = line.match(/^(\d+)[.)]\s+(.*)/)
    const bullet = line.match(/^[*\-•]\s+(.*)/)
    const prev = blocks[blocks.length - 1]
    if (step) {
      if (prev?.k === 'steps') prev.items.push(parseInline(step[2]))
      else blocks.push({ k: 'steps', items: [parseInline(step[2])] })
    } else if (bullet) {
      if (prev?.k === 'ul') prev.items.push(parseInline(bullet[1]))
      else blocks.push({ k: 'ul', items: [parseInline(bullet[1])] })
    } else {
      blocks.push({ k: 'p', i: parseInline(line) })
    }
  }
  return blocks
}

/** Texto plano para "Escuchar": sin marcas de formato ni números de cita. */
export function plainText(text: string) {
  return text.replace(/\*\*/g, '').replace(/\[\d+(?:\s*[,;]\s*\d+)*\]/g, '').replace(/\s+/g, ' ').trim()
}
