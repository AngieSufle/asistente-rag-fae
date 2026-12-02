import { useState, type ReactNode } from 'react'
import {
  MessageCircle, Compass, Info, Home, CalendarRange, Users, MoreHorizontal, History, Settings, LogOut, Menu, X,
  LayoutDashboard, FileText, PhoneCall, ClipboardCheck, Images, UserPlus, Link2, Contact, BarChart3, ShieldCheck, SlidersHorizontal, Gauge, ScrollText, Heart, Lock,
} from 'lucide-react'
import { Button, cx, HelpNowButton, IconButton, Toast, EmptyState, Badge } from '../ds/ui'
import { ProtoProvider, useProto, type ProtoApi, type ProtoState, type Screen } from './store'
import { Overlays } from './overlays'
import { ChatView, NationalChannels, DuplaMini } from './chat'
import { OpenScreens } from './open'
import { FamilyScreens } from './family'
import { AdminScreens, ADMIN_NAV, allowed } from './admin'
import { ROLE_LABEL, ROLE_USER } from '../data/admin'
import { Brand, BrandMark } from '../ds/brand'

const NO_NAV: Screen[] = ['welcome', 'activate', 'invite-expired', 'invite-used', 'verify', 'consent', 'login', 'recover', 'session-expired', 'profile']

type NavItem = { screen: Screen; label: string; icon: ReactNode }
const OPEN_NAV: NavItem[] = [
  { screen: 'chat', label: 'Asistente', icon: <MessageCircle className="size-5" /> },
  { screen: 'apply', label: 'Quiero acoger', icon: <Compass className="size-5" /> },
  { screen: 'testimonials', label: 'Recursos', icon: <Heart className="size-5" /> },
  { screen: 'about', label: 'Acerca', icon: <Info className="size-5" /> },
]
const FAMILY_NAV: NavItem[] = [
  { screen: 'home', label: 'Inicio', icon: <Home className="size-5" /> },
  { screen: 'chat', label: 'Asistente', icon: <MessageCircle className="size-5" /> },
  { screen: 'timeline', label: 'Mi acogimiento', icon: <CalendarRange className="size-5" /> },
  { screen: 'dupla', label: 'Mi dupla', icon: <Users className="size-5" /> },
  { screen: 'more', label: 'Más', icon: <MoreHorizontal className="size-5" /> },
]
const FAMILY_SIDE_EXTRA: NavItem[] = [
  { screen: 'history', label: 'Mis conversaciones', icon: <History className="size-5" /> },
  { screen: 'settings', label: 'Configuración y privacidad', icon: <Settings className="size-5" /> },
  { screen: 'about', label: 'Acerca del asistente', icon: <Info className="size-5" /> },
]

function TopBar() {
  const { open, area, go, screen } = useProto()
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-sand-200 bg-surface/95 px-3 backdrop-blur @3xl:px-5">
      <button type="button" className="min-w-0 rounded-xl" onClick={() => go(area === 'family' ? 'home' : 'welcome')} aria-label="Ir al inicio">
        <Brand sub={false} compact />
      </button>
      {area === 'family' && <span className="hidden @md:block"><Badge tone="sage">Modo familia</Badge></span>}
      <span className="flex-1" />
      {screen !== 'about' && (
        <IconButton label="Cómo funciona el asistente" onClick={() => (screen === 'welcome' ? open({ type: 'limits' }) : go('about'))}>
          <Info className="size-5" />
        </IconButton>
      )}
      <HelpNowButton onClick={() => open({ type: 'help' })} />
    </header>
  )
}

function BottomNav({ items }: { items: NavItem[] }) {
  const { screen, go } = useProto()
  return (
    <nav aria-label="Navegación principal" className="z-20 flex shrink-0 border-t border-sand-200 bg-surface pb-1 @5xl:hidden">
      {items.map((it) => {
        const active = screen === it.screen || (it.screen === 'more' && ['history', 'settings', 'about'].includes(screen))
        return (
          <button
            key={it.screen}
            type="button"
            onClick={() => go(it.screen)}
            aria-current={active ? 'page' : undefined}
            className={cx('flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold', active ? 'text-petrol-700' : 'text-ink-muted hover:text-ink')}
          >
            <span className={cx('flex h-7 w-12 items-center justify-center rounded-full', active && 'bg-petrol-50')}>{it.icon}</span>
            {it.label}
          </button>
        )
      })}
    </nav>
  )
}

function SideNav({ items }: { items: NavItem[] }) {
  const { screen, go, area } = useProto()
  return (
    <nav aria-label="Navegación principal" className="hidden w-64 shrink-0 flex-col gap-1 border-r border-sand-200 bg-surface p-3 @5xl:flex">
      {items.map((it) => (
        <button
          key={it.screen}
          type="button"
          onClick={() => go(it.screen)}
          aria-current={screen === it.screen ? 'page' : undefined}
          className={cx('flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium', screen === it.screen ? 'bg-petrol-50 text-petrol-800' : 'text-ink-soft hover:bg-sand-50 hover:text-ink')}
        >
          {it.icon}
          {it.label}
        </button>
      ))}
      <span className="flex-1" />
      {area === 'open' ? (
        <div className="rounded-2xl bg-sand-50 p-3 text-sm">
          <p className="font-semibold text-ink">¿Te invitó tu dupla?</p>
          <p className="mt-0.5 text-ink-soft">Usa el enlace que te envió para activar tu cuenta.</p>
          <Button className="mt-2" size="sm" variant="secondary" full onClick={() => go('login', 'family')}>Ingresar como familia</Button>
        </div>
      ) : (
        <Button variant="ghost" icon={<LogOut className="size-4" />} onClick={() => go('welcome', 'open')}>Cerrar sesión</Button>
      )}
    </nav>
  )
}

function HelpRail() {
  const { area, open } = useProto()
  return (
    <aside aria-label="Ayuda inmediata" className="hidden w-80 shrink-0 flex-col gap-3 overflow-y-auto border-l border-sand-200 bg-surface p-4 @7xl:flex">
      <p className="text-sm font-semibold text-alert-strong">Ayuda inmediata</p>
      <NationalChannels />
      {area === 'family' && <DuplaMini />}
      <Button variant="ghost" size="sm" onClick={() => open({ type: 'zone' })}>Ver canales de mi zona</Button>
    </aside>
  )
}

function MainArea() {
  const { area, screen } = useProto()
  if (area === 'admin') return <AdminShell />
  const showNav = !NO_NAV.includes(screen)
  const items = area === 'family' ? FAMILY_NAV : OPEN_NAV
  const side = area === 'family' ? [...FAMILY_NAV.filter((i) => i.screen !== 'more'), ...FAMILY_SIDE_EXTRA] : OPEN_NAV
  return (
    <>
      <TopBar />
      <div className="flex min-h-0 flex-1">
        {showNav && <SideNav items={side} />}
        <main id="contenido" className={cx('min-h-0 min-w-0 flex-1', screen === 'chat' ? 'flex flex-col' : 'overflow-y-auto')}>
          {screen === 'chat' ? <ChatView /> : area === 'family' ? <FamilyScreens /> : <OpenScreens />}
        </main>
        {showNav && <HelpRail />}
      </div>
      {showNav && <BottomNav items={items} />}
    </>
  )
}

/* ---------- Backoffice ---------- */
const ADMIN_ICONS: Record<string, ReactNode> = {
  dashboard: <LayoutDashboard className="size-5" />, docs: <FileText className="size-5" />, channels: <PhoneCall className="size-5" />,
  review: <ClipboardCheck className="size-5" />, media: <Images className="size-5" />, duplas: <UserPlus className="size-5" />,
  invitations: <Link2 className="size-5" />, 'dupla-contact': <Contact className="size-5" />, gaps: <BarChart3 className="size-5" />,
  users: <ShieldCheck className="size-5" />, params: <SlidersHorizontal className="size-5" />, eval: <Gauge className="size-5" />, audit: <ScrollText className="size-5" />,
}

function AdminShell() {
  const { screen, role, go, open } = useProto()
  const [menu, setMenu] = useState(false)
  if (screen === 'admin-login' || screen === 'admin-2fa') {
    return (
      <>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-sand-200 bg-surface px-4">
          <Brand sub={false} compact />
          <Badge tone="neutral">Backoffice</Badge>
          <span className="flex-1" />
          <HelpNowButton onClick={() => open({ type: 'help' })} />
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto"><AdminScreens /></main>
      </>
    )
  }
  const nav = ADMIN_NAV.filter((n) => n.roles.includes(role))
  const NavList = (
    <ul className="flex flex-col gap-0.5">
      {nav.map((n) => (
        <li key={n.screen}>
          <button
            type="button"
            onClick={() => { go(n.screen); setMenu(false) }}
            aria-current={screen === n.screen ? 'page' : undefined}
            className={cx('flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] font-medium', screen === n.screen || (screen.startsWith('doc-') && n.screen === 'docs') ? 'bg-white/10 text-white' : 'text-petrol-100 hover:bg-white/5 hover:text-white')}
          >
            {ADMIN_ICONS[n.screen]}
            <span className="flex-1">{n.label}</span>
            {n.id && <span className="text-[11px] text-petrol-200/70">{n.id}</span>}
          </button>
        </li>
      ))}
    </ul>
  )
  return (
    <div className="flex min-h-0 flex-1">
      <aside aria-label="Navegación del backoffice" className="hidden w-64 shrink-0 flex-col gap-4 bg-petrol-800 p-3 @4xl:flex">
        <div className="flex items-center gap-2 px-2 pt-1">
          <BrandMark size={32} />
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">Asistente FAE</p>
            <p className="text-xs text-petrol-200">Backoffice</p>
          </div>
        </div>
        {NavList}
        <span className="flex-1" />
        <div className="rounded-xl bg-white/5 p-3 text-xs text-petrol-100">
          <p className="flex items-center gap-1.5 font-semibold text-white"><Lock className="size-3.5" /> Privacidad</p>
          Ningún rol puede ver conversaciones de las familias.
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-sand-200 bg-surface px-3 @3xl:px-5">
          <IconButton label="Abrir menú" className="@4xl:hidden" onClick={() => setMenu(true)}><Menu className="size-5" /></IconButton>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold text-ink">{ROLE_USER[role].name}</p>
            <p className="truncate text-xs text-ink-muted">{ROLE_LABEL[role]} · {ROLE_USER[role].org}</p>
          </div>
          <HelpNowButton compact onClick={() => open({ type: 'help' })} />
          <IconButton label="Cerrar sesión" onClick={() => go('admin-login')}><LogOut className="size-5" /></IconButton>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto bg-canvas">
          {allowed(screen, role) ? (
            <AdminScreens />
          ) : (
            <EmptyState icon={<Lock className="size-6" />} title="No tienes permiso para ver esta sección">
              Tu rol ({ROLE_LABEL[role]}) no incluye esta función. Si crees que es un error, contacta al administrador técnico.
            </EmptyState>
          )}
        </main>
      </div>
      {menu && (
        <div className="absolute inset-0 z-40 flex @4xl:hidden">
          <div className="flex w-72 flex-col gap-4 bg-petrol-800 p-3">
            <div className="flex items-center justify-between px-1">
              <p className="text-sm font-semibold text-white">Menú</p>
              <button type="button" aria-label="Cerrar menú" onClick={() => setMenu(false)} className="inline-flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10"><X className="size-5" /></button>
            </div>
            {NavList}
          </div>
          <div className="flex-1 bg-ink/40" onClick={() => setMenu(false)} aria-hidden />
        </div>
      )}
    </div>
  )
}

function Shell() {
  const { toast, textScale } = useProto()
  return (
    <div className="@container relative flex h-full w-full flex-col overflow-hidden bg-canvas text-ink" style={textScale !== 1 ? { zoom: textScale } : undefined}>
      <MainArea />
      <Overlays />
      {toast && <Toast tone={toast.tone}>{toast.text}</Toast>}
    </div>
  )
}

export function ProtoApp({ initial, embedded, live, onNavigate, onReady }: { initial?: Partial<ProtoState>; embedded?: boolean; live?: boolean; onNavigate?: (s: ProtoState) => void; onReady?: (api: ProtoApi) => void }) {
  return (
    <ProtoProvider initial={initial} embedded={embedded} live={live} onNavigate={onNavigate} onReady={onReady}>
      <Shell />
    </ProtoProvider>
  )
}
