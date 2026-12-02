import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { DocsNavCtx } from './docs/Frame'
import { Cover, Research, Wireframes, PAGES_INDEX } from './docs/Context'
import { DesignSystem } from './docs/DesignSystem'
import { OpenGallery, FamilyGallery, BackofficeGallery, StatesGallery } from './docs/Galleries'
import { Prototypes } from './docs/Prototypes'
import { Handoff } from './docs/Handoff'
import { BrandMark } from './ds/brand'
import { cx } from './ds/ui'
import type { ProtoState } from './proto/store'

type Preset = { initial: Partial<ProtoState>; label?: string; nonce: number }

export default function App() {
  const [page, setPage] = useState(() => (typeof location !== 'undefined' && location.hash.slice(1)) || '00')
  const [preset, setPreset] = useState<Preset | undefined>()
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    if (location.hash.slice(1) !== page) history.replaceState(null, '', `#${page}`)
    document.getElementById('doc-main')?.scrollTo({ top: 0 })
    setMenu(false)
  }, [page])

  const nav = {
    goPage: setPage,
    openProto: (initial: Partial<ProtoState>, label?: string) => {
      setPreset({ initial, label, nonce: Date.now() })
      setPage('08')
    },
  }

  const content: Record<string, React.ReactNode> = {
    '00': <Cover />,
    '01': <Research />,
    '02': <Wireframes />,
    '03': <DesignSystem />,
    '04': <OpenGallery />,
    '05': <FamilyGallery />,
    '06': <BackofficeGallery />,
    '07': <StatesGallery />,
    '08': <Prototypes key={preset?.nonce ?? 0} preset={preset} />,
    '09': <Handoff />,
  }

  const NavList = (
    <ul className="flex flex-col gap-0.5">
      {PAGES_INDEX.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            onClick={() => setPage(p.id)}
            aria-current={page === p.id ? 'page' : undefined}
            className={cx(
              'flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm',
              page === p.id ? 'bg-petrol-50 font-semibold text-petrol-800' : 'text-ink-soft hover:bg-sand-50 hover:text-ink',
            )}
          >
            <span className="w-5 font-mono text-xs text-ink-muted">{p.id}</span>
            {p.title}
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <DocsNavCtx.Provider value={nav}>
      <div className="flex h-screen flex-col overflow-hidden bg-canvas lg:flex-row">
        <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r border-sand-200 bg-surface p-4 lg:flex">
          <div className="flex items-center gap-2.5 px-1">
            <BrandMark size={34} />
            <div className="leading-tight">
              <p className="text-sm font-semibold text-ink">Asistente FAE</p>
              <p className="text-xs text-ink-muted">Propuesta UX/UI · USS</p>
            </div>
          </div>
          <nav aria-label="Páginas del archivo">{NavList}</nav>
          <span className="flex-1" />
          <p className="px-1 text-xs leading-relaxed text-ink-muted">Proyecto académico. Datos simulados; identidad visual provisional.</p>
        </aside>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-sand-200 bg-surface px-3 lg:hidden">
          <button type="button" aria-label="Abrir índice" onClick={() => setMenu(true)} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-sand-100">
            <Menu className="size-5" />
          </button>
          <BrandMark size={28} />
          <p className="truncate text-sm font-semibold text-ink">
            {page} · {PAGES_INDEX.find((p) => p.id === page)?.title}
          </p>
        </header>
        {menu && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="flex w-72 flex-col gap-4 bg-surface p-4 shadow-raised">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-ink">Índice</p>
                <button type="button" aria-label="Cerrar índice" onClick={() => setMenu(false)} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-sand-100">
                  <X className="size-5" />
                </button>
              </div>
              <nav aria-label="Páginas del archivo">{NavList}</nav>
            </div>
            <div className="flex-1 bg-ink/40" onClick={() => setMenu(false)} aria-hidden />
          </div>
        )}
        <main id="doc-main" className={cx('min-h-0 min-w-0 flex-1', page === '08' ? 'overflow-y-auto lg:overflow-hidden' : 'overflow-y-auto')}>
          {content[page] ?? content['00']}
        </main>
      </div>
    </DocsNavCtx.Provider>
  )
}
