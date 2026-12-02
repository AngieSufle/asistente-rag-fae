import { type ReactNode, type ButtonHTMLAttributes, useEffect, useId, useRef } from 'react'
import { AlertTriangle, CheckCircle2, Info, Loader2, LifeBuoy, OctagonAlert, X, ChevronDown, Inbox, Leaf } from 'lucide-react'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

/* ---------- Botones ---------- */
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'help' | 'soft'
type Size = 'md' | 'lg' | 'sm'
export type ForcedState = 'normal' | 'hover' | 'focus' | 'disabled' | 'loading' | 'error'

const VARIANTS: Record<Variant, { base: string; hover: string }> = {
  primary: { base: 'bg-petrol-600 text-white', hover: 'hover:bg-petrol-700' },
  secondary: { base: 'bg-surface text-petrol-700 ring-1 ring-inset ring-sand-300', hover: 'hover:bg-sand-50 hover:ring-petrol-200' },
  soft: { base: 'bg-petrol-50 text-petrol-700', hover: 'hover:bg-petrol-100' },
  ghost: { base: 'bg-transparent text-ink-soft', hover: 'hover:bg-sand-100 hover:text-ink' },
  danger: { base: 'bg-surface text-alert ring-1 ring-inset ring-alert-line', hover: 'hover:bg-alert-soft' },
  help: { base: 'bg-alert text-white', hover: 'hover:bg-alert-strong' },
}
const FORCED_HOVER: Record<Variant, string> = {
  primary: 'bg-petrol-700!',
  secondary: 'bg-sand-50! ring-petrol-200!',
  soft: 'bg-petrol-100!',
  ghost: 'bg-sand-100! text-ink!',
  danger: 'bg-alert-soft!',
  help: 'bg-alert-strong!',
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading,
  forced,
  full,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  iconRight?: ReactNode
  loading?: boolean
  forced?: ForcedState
  full?: boolean
}) {
  const v = VARIANTS[variant]
  const isLoading = loading || forced === 'loading'
  const disabled = rest.disabled || forced === 'disabled' || isLoading
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled}
      aria-busy={isLoading || undefined}
      className={cx(
        'inline-flex select-none items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold transition-colors',
        size === 'lg' && 'min-h-14 px-6 text-[17px]',
        size === 'md' && 'min-h-11 px-4 text-[15px]',
        size === 'sm' && 'min-h-9 px-3 text-sm',
        v.base,
        !disabled && v.hover,
        forced === 'hover' && FORCED_HOVER[variant],
        forced === 'focus' && 'outline-3 outline-offset-2 outline-petrol-500',
        forced === 'error' && 'ring-2! ring-alert!',
        disabled && 'cursor-not-allowed opacity-50',
        full && 'w-full',
        className,
      )}
    >
      {isLoading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
      {iconRight}
    </button>
  )
}

export function IconButton({ label, children, className, tone = 'ghost', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: 'ghost' | 'soft' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cx(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-40',
        tone === 'ghost' ? 'text-ink-soft hover:bg-sand-100 hover:text-ink' : 'bg-petrol-50 text-petrol-700 hover:bg-petrol-100',
        className,
      )}
    >
      {children}
    </button>
  )
}

/** Botón fijo "Ayuda ahora" — siempre visible (HU-10). */
export function HelpNowButton({ onClick, compact, forced }: { onClick?: () => void; compact?: boolean; forced?: ForcedState }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className={cx(
        'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-alert pr-4 pl-3 text-[15px] font-semibold text-white shadow-soft transition-colors hover:bg-alert-strong',
        compact && 'pr-3',
        forced === 'hover' && 'bg-alert-strong',
        forced === 'focus' && 'outline-3 outline-offset-2 outline-petrol-500',
      )}
    >
      <LifeBuoy className="size-5" aria-hidden />
      <span>Ayuda ahora</span>
    </button>
  )
}

/* ---------- Badges / indicadores de estado ---------- */
type Tone = 'neutral' | 'petrol' | 'sage' | 'amber' | 'alert' | 'outline'
const TONES: Record<Tone, string> = {
  neutral: 'bg-sand-100 text-ink-soft',
  petrol: 'bg-petrol-50 text-petrol-700',
  sage: 'bg-sage-50 text-sage-700',
  amber: 'bg-amber-soft text-amber-ink',
  alert: 'bg-alert-soft text-alert-strong',
  outline: 'bg-surface text-ink-soft ring-1 ring-inset ring-sand-200',
}
export function Badge({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', TONES[tone], className)}>
      {icon}
      {children}
    </span>
  )
}

export function DemoTag({ children = 'Simulado' }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-petrol-200 bg-petrol-50/60 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-petrol-700 uppercase">
      {children}
    </span>
  )
}

/* ---------- Campos ---------- */
export function Field({
  label,
  hint,
  error,
  children,
  optional,
}: {
  label: string
  hint?: string
  error?: string
  optional?: boolean
  children: (id: string, describedBy?: string) => ReactNode
}) {
  const id = useId()
  const descId = hint || error ? `${id}-desc` : undefined
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-semibold text-ink">
        {label} {optional && <span className="font-normal text-ink-muted">(opcional)</span>}
      </label>
      {children(id, descId)}
      {(hint || error) && (
        <p id={descId} className={cx('flex items-start gap-1 text-sm', error ? 'text-alert' : 'text-ink-muted')}>
          {error && <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />}
          {error || hint}
        </p>
      )}
    </div>
  )
}

export const inputCls = (error?: boolean, forced?: ForcedState) =>
  cx(
    'min-h-12 w-full rounded-[var(--radius-control)] border bg-surface px-3.5 text-[16px] text-ink placeholder:text-ink-muted/80 transition-colors focus:border-petrol-500 focus:ring-3 focus:ring-petrol-100 focus:outline-none',
    error || forced === 'error' ? 'border-alert' : 'border-sand-300 hover:border-sand-300',
    forced === 'hover' && 'border-petrol-200',
    forced === 'focus' && 'border-petrol-500 ring-3 ring-petrol-100',
    forced === 'disabled' && 'cursor-not-allowed bg-sand-50 text-ink-muted',
  )

export function Select({ id, value, onChange, options, placeholder, describedBy, error, forced }: { id?: string; value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; describedBy?: string; error?: boolean; forced?: ForcedState }) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        aria-describedby={describedBy}
        aria-invalid={error || undefined}
        disabled={forced === 'disabled'}
        onChange={(e) => onChange(e.target.value)}
        className={cx(inputCls(error, forced), 'appearance-none pr-10')}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-ink-muted" aria-hidden />
    </div>
  )
}

export function Checkbox({ checked, onChange, children, error }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; error?: boolean }) {
  return (
    <label className={cx('flex min-h-11 cursor-pointer items-start gap-3 rounded-[var(--radius-control)] p-2 -m-2 hover:bg-sand-50')}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={cx('mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-petrol-600', error && 'outline-2 outline-alert')}
      />
      <span className="text-[15px] leading-snug text-ink">{children}</span>
    </label>
  )
}

export function Radio({ name, value, checked, onChange, children }: { name: string; value: string; checked: boolean; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <label
      className={cx(
        'flex min-h-12 cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border px-3.5 text-[15px] font-medium transition-colors',
        checked ? 'border-petrol-500 bg-petrol-50 text-petrol-800' : 'border-sand-300 bg-surface text-ink hover:border-petrol-200',
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="size-5 accent-petrol-600" />
      {children}
    </label>
  )
}

/* ---------- Tarjetas ---------- */
export function Card({ children, className, as: As = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' | 'li' } & Record<string, unknown>) {
  return (
    <As {...rest} className={cx('rounded-[var(--radius-card)] border border-sand-200 bg-surface shadow-soft', className)}>
      {children}
    </As>
  )
}

/* ---------- Alertas del semáforo ---------- */
export type Level = 'verde' | 'amarillo' | 'rojo' | 'info'
const LEVEL: Record<Level, { wrap: string; icon: ReactNode; label: string }> = {
  verde: { wrap: 'bg-sage-50 border-sage-100 text-sage-700', icon: <Leaf className="size-5" aria-hidden />, label: 'Orientación general' },
  amarillo: { wrap: 'bg-amber-soft border-amber-line text-amber-ink', icon: <AlertTriangle className="size-5" aria-hidden />, label: 'Te recomendamos hablar con tu dupla' },
  rojo: { wrap: 'bg-alert-soft border-alert-line text-alert-strong', icon: <OctagonAlert className="size-5" aria-hidden />, label: 'Necesitas ayuda de una persona ahora' },
  info: { wrap: 'bg-petrol-50 border-petrol-100 text-petrol-800', icon: <Info className="size-5" aria-hidden />, label: 'Información' },
}
export function Alert({ level, title, children, action }: { level: Level; title?: string; children?: ReactNode; action?: ReactNode }) {
  const l = LEVEL[level]
  return (
    <div role={level === 'rojo' ? 'alert' : 'status'} className={cx('flex gap-3 rounded-[var(--radius-card)] border p-4', l.wrap)}>
      <span className="mt-0.5 shrink-0">{l.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold">{title ?? l.label}</p>
        {children && <div className="mt-1 text-[15px] leading-relaxed text-ink">{children}</div>}
        {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
      </div>
    </div>
  )
}

export function Banner({ tone = 'info', children, onClose, icon }: { tone?: 'info' | 'success' | 'warning' | 'error'; children: ReactNode; onClose?: () => void; icon?: ReactNode }) {
  const m = {
    info: ['bg-petrol-50 text-petrol-800 border-petrol-100', <Info key="i" className="size-5" aria-hidden />],
    success: ['bg-sage-50 text-sage-700 border-sage-100', <CheckCircle2 key="s" className="size-5" aria-hidden />],
    warning: ['bg-amber-soft text-amber-ink border-amber-line', <AlertTriangle key="w" className="size-5" aria-hidden />],
    error: ['bg-alert-soft text-alert-strong border-alert-line', <OctagonAlert key="e" className="size-5" aria-hidden />],
  }[tone] as [string, ReactNode]
  return (
    <div role="status" className={cx('flex items-start gap-3 rounded-[var(--radius-control)] border px-4 py-3 text-[15px]', m[0])}>
      <span className="mt-0.5 shrink-0">{icon ?? m[1]}</span>
      <div className="min-w-0 flex-1 leading-snug">{children}</div>
      {onClose && (
        <button type="button" aria-label="Cerrar aviso" onClick={onClose} className="-m-2 inline-flex size-10 items-center justify-center rounded-full hover:bg-black/5">
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

/* ---------- Carga y vacíos ---------- */
export function Spinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-[15px] text-ink-soft">
      <Loader2 className="size-5 animate-spin text-petrol-500" aria-hidden />
      {label}
    </span>
  )
}
export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('animate-pulse rounded-md bg-sand-100', className)} aria-hidden />
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-sand-100 text-ink-muted">{icon ?? <Inbox className="size-6" aria-hidden />}</div>
      <p className="text-[17px] font-semibold text-ink">{title}</p>
      {children && <p className="mt-1 max-w-sm text-[15px] text-ink-soft">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/* ---------- Hoja inferior / panel / modal ---------- */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  side = 'bottom',
  tone,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  footer?: ReactNode
  side?: 'bottom' | 'center'
  tone?: 'alert'
}) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useEffect(() => {
    if (!open) return
    ref.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="absolute inset-0 z-40 flex items-end justify-center @3xl:items-center">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx(
          'relative flex max-h-[92%] w-full flex-col bg-surface shadow-raised focus:outline-none',
          'rounded-t-[22px] @3xl:max-w-xl @3xl:rounded-[22px]',
          side === 'center' && 'mx-4 mb-4 rounded-[22px] @3xl:mb-0',
        )}
      >
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-sand-200 @3xl:hidden" aria-hidden />
        <div className={cx('flex items-center gap-3 border-b px-5 py-3', tone === 'alert' ? 'border-alert-line' : 'border-sand-100')}>
          <h2 id={titleId} className="min-w-0 flex-1 text-[18px] font-semibold text-ink">
            {title}
          </h2>
          <IconButton label="Cerrar" onClick={onClose}>
            <X className="size-5" />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-sand-100 px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}

/* ---------- Toast ---------- */
export function Toast({ children, tone = 'success' }: { children: ReactNode; tone?: 'success' | 'error' }) {
  return (
    <div
      role="status"
      className={cx(
        'pointer-events-none absolute bottom-24 left-1/2 z-50 flex max-w-[90%] -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-white shadow-raised @3xl:bottom-8',
        tone === 'success' ? 'bg-ink' : 'bg-alert',
      )}
    >
      {tone === 'success' ? <CheckCircle2 className="size-4" aria-hidden /> : <OctagonAlert className="size-4" aria-hidden />}
      {children}
    </div>
  )
}

/* ---------- Tabla ---------- */
export function Table({ head, children, caption }: { head: ReactNode[]; children: ReactNode; caption?: string }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-sand-200 bg-surface">
      <table className="w-full min-w-[560px] text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-sand-50 text-xs font-semibold tracking-wide text-ink-muted uppercase">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className="px-4 py-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-sand-100">{children}</tbody>
      </table>
    </div>
  )
}

export function Pagination({ page = 1, total = 3 }: { page?: number; total?: number }) {
  return (
    <nav aria-label="Paginación" className="flex items-center justify-between gap-2 text-sm text-ink-soft">
      <span>
        Página {page} de {total}
      </span>
      <div className="flex gap-1">
        <Button variant="secondary" size="sm" disabled={page === 1}>
          Anterior
        </Button>
        {Array.from({ length: total }, (_, i) => (
          <Button key={i} variant={i + 1 === page ? 'soft' : 'ghost'} size="sm" aria-current={i + 1 === page ? 'page' : undefined}>
            {i + 1}
          </Button>
        ))}
        <Button variant="secondary" size="sm" disabled={page === total}>
          Siguiente
        </Button>
      </div>
    </nav>
  )
}

export function Section({ title, children, kicker, action }: { title: string; children: ReactNode; kicker?: string; action?: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          {kicker && <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">{kicker}</p>}
          <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
