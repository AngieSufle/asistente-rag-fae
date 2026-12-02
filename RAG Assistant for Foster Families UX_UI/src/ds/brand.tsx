export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="shrink-0">
      <rect width="40" height="40" rx="12" fill="var(--color-petrol-600)" />
      <path d="M20 30c-5.5-3.6-9-7-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 4-3.5 7.4-9 11Z" fill="#fff" opacity=".95" />
      <path d="M14 22.5c2.2 2.4 4 3.7 6 5" stroke="var(--color-sage-500)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function Brand({ sub = true, compact }: { sub?: boolean; compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <BrandMark />
      <div className={compact ? 'hidden min-w-0 leading-tight @sm:block' : 'min-w-0 leading-tight'}>
        <p className="truncate text-[16px] font-semibold text-ink">Asistente FAE</p>
        {sub && <p className="truncate text-xs text-ink-muted">Observatorio de Familias de Acogida · USS</p>}
      </div>
    </div>
  )
}

