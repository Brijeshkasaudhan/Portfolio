import { Eye } from 'lucide-react'
import type { VisitorStatus } from '../hooks/useVisitorCount'
import { useAnimatedNumber } from '../hooks/useAnimatedNumber'

interface VisitorBadgeProps {
  count: number | null
  status: VisitorStatus
  variant?: 'pill' | 'footer' | 'inline'
}

export function VisitorBadge({ count, status, variant = 'pill' }: VisitorBadgeProps) {
  const animated = useAnimatedNumber(count, 800)
  const formatted =
    animated !== null ? animated.toLocaleString('en-IN') : status === 'loading' ? '···' : '—'

  const title =
    status === 'live'
      ? 'Live portfolio visitor count (session-deduplicated)'
      : status === 'cached'
        ? 'Showing last cached visitor count'
        : 'Visitor counter temporarily offline'

  const dotColor =
    status === 'live' ? 'bg-accent' : status === 'cached' ? 'bg-gold' : 'bg-subtle'

  if (variant === 'inline') {
    return (
      <span
        className="inline-flex items-center gap-2 text-xs text-muted tabular-nums"
        title={title}
      >
        <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
          {status === 'live' && (
            <span className="status-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
          )}
          <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${dotColor}`} />
        </span>
        <Eye className="h-3.5 w-3.5 text-subtle" aria-hidden="true" />
        <span>
          <strong className="font-mono font-semibold text-ink">{formatted}</strong>{' '}
          {animated === 1 ? 'view' : 'views'}
        </span>
      </span>
    )
  }

  if (variant === 'footer') {
    return (
      <div
        className="inline-flex items-center gap-2.5 border border-line-strong bg-surface px-3.5 py-2 text-xs text-muted tabular-nums"
        title={title}
      >
        <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
          {status === 'live' && (
            <span className="status-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
          )}
          <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${dotColor}`} />
        </span>
        <Eye className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        <span>
          <strong className="font-mono font-semibold text-ink">{formatted}</strong>{' '}
          {animated === 1 ? 'visitor has' : 'visitors have'} viewed this portfolio
        </span>
      </div>
    )
  }

  return (
    <span
      className="inline-flex h-9 items-center gap-2 border border-line px-3 text-xs text-muted tabular-nums"
      title={title}
      aria-label={`Portfolio views: ${formatted}`}
    >
      <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
        {status === 'live' && (
          <span className="status-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${dotColor}`} />
      </span>
      <Eye className="h-3.5 w-3.5 text-subtle" aria-hidden="true" />
      <span className="font-mono text-[12px] font-medium text-ink">{formatted}</span>
      <span className="hidden lg:inline text-[11.5px] text-subtle">
        {animated === 1 ? 'view' : 'views'}
      </span>
    </span>
  )
}
