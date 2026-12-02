import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Play, Smartphone, Monitor } from 'lucide-react'
import { ProtoApp } from '../proto/ProtoApp'
import type { ProtoState } from '../proto/store'
import { Badge, cx } from '../ds/ui'

export type Status = 'esencial' | 'posterior' | 'validar'
export const STATUS_META: Record<Status, { label: string; tone: 'petrol' | 'neutral' | 'amber' }> = {
  esencial: { label: 'Esencial', tone: 'petrol' },
  posterior: { label: 'Posterior', tone: 'neutral' },
  validar: { label: 'Pendiente de validación', tone: 'amber' },
}

type DocsNav = { openProto: (initial: Partial<ProtoState>, label?: string) => void; goPage: (id: string) => void }
export const DocsNavCtx = createContext<DocsNav>({ openProto: () => {}, goPage: () => {} })
export const useDocsNav = () => useContext(DocsNavCtx)

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setSeen(true), { rootMargin: '400px' })
    io.observe(el)
    return () => io.disconnect()
  }, [seen])
  return [ref, seen] as const
}

export function Frame({
  id,
  title,
  hu,
  initial,
  device = 'mobile',
  status = 'esencial',
  note,
  height = 720,
}: {
  id: string
  title: string
  hu?: string
  initial: Partial<ProtoState>
  device?: 'mobile' | 'desktop'
  status?: Status
  note?: string
  height?: number
}) {
  const [ref, seen] = useInView<HTMLDivElement>()
  const { openProto } = useDocsNav()
  const w = device === 'mobile' ? 360 : 1440
  const h = device === 'mobile' ? height : 900
  const scale = device === 'mobile' ? 1 : 0.5
  return (
    <figure className="flex w-fit max-w-full flex-col gap-2">
      <figcaption className="flex flex-wrap items-center gap-2" style={{ maxWidth: w * scale }}>
        <span className="rounded-md bg-ink px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">{id}</span>
        <span className="text-sm font-semibold text-ink">{title}</span>
        <span className="flex-1" />
        {device === 'mobile' ? <Smartphone className="size-3.5 text-ink-muted" aria-label="360 px" /> : <Monitor className="size-3.5 text-ink-muted" aria-label="1440 px" />}
      </figcaption>
      <div ref={ref} className="relative overflow-hidden rounded-[20px] border border-sand-300 bg-canvas shadow-raised" style={{ width: w * scale, height: h * scale }}>
        {seen ? (
          <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <ProtoApp initial={initial} embedded />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink-muted">Cargando pantalla…</div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5" style={{ maxWidth: w * scale }}>
        <Badge tone={STATUS_META[status].tone}>{STATUS_META[status].label}</Badge>
        {hu && <Badge tone="outline">{hu}</Badge>}
        <span className="flex-1" />
        <button type="button" onClick={() => openProto(initial, `${id} · ${title}`)} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-petrol-700 hover:bg-petrol-50">
          <Play className="size-3.5" /> Abrir en prototipo
        </button>
      </div>
      {note && <p className="text-xs leading-relaxed text-ink-muted" style={{ maxWidth: w * scale }}>{note}</p>}
    </figure>
  )
}

export function DocPage({ code, title, intro, children }: { code: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 py-8 lg:px-10 lg:py-10">
      <header className="mb-8 max-w-3xl">
        <p className="font-mono text-sm font-semibold text-petrol-600">{code}</p>
        <h1 className="mt-1 text-[32px] leading-tight font-semibold tracking-tight text-ink lg:text-[40px]">{title}</h1>
        {intro && <div className="mt-3 text-[16px] leading-relaxed text-ink-soft">{intro}</div>}
      </header>
      <div className="flex flex-col gap-12">{children}</div>
    </div>
  )
}

export function Group({ title, desc, children, className }: { title: string; desc?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section>
      <div className="mb-4 max-w-3xl border-b border-sand-200 pb-3">
        <h2 className="text-[20px] font-semibold text-ink">{title}</h2>
        {desc && <p className="mt-1 text-[15px] text-ink-soft">{desc}</p>}
      </div>
      <div className={cx('flex flex-wrap gap-8', className)}>{children}</div>
    </section>
  )
}

export function Note({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
      {title && <p className="mb-1.5 text-[15px] font-semibold text-ink">{title}</p>}
      <div className="text-[14px] leading-relaxed text-ink-soft">{children}</div>
    </div>
  )
}
