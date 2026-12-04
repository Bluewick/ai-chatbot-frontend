import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const STATUS_MAP = {
  connected: {
    label: 'Live',
    dotClass: 'bg-success',
    variant: 'outline',
  },
  healthy: {
    label: 'API Healthy',
    dotClass: 'bg-success',
    variant: 'outline',
  },
  reconnecting: {
    label: 'Reconnecting',
    dotClass: 'bg-warning animate-pulse',
    variant: 'warning',
  },
  connecting: {
    label: 'Connecting',
    dotClass: 'bg-info animate-pulse',
    variant: 'info',
  },
  offline: {
    label: 'REST Fallback',
    dotClass: 'bg-muted-foreground',
    variant: 'secondary',
  },
  error: {
    label: 'Unreachable',
    dotClass: 'bg-destructive',
    variant: 'error',
  },
}

export function ConnectionStatusBadge({
  status = 'connected',
  label,
  className,
}) {
  const config = STATUS_MAP[status] || STATUS_MAP.offline

  return (
    <Badge
      className={cn('gap-1.5', className)}
      size="sm"
      variant={config.variant}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full', config.dotClass)}
      />
      <span>{label || config.label}</span>
    </Badge>
  )
}

export default ConnectionStatusBadge
