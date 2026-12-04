import {
  Card,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
} from '@/components/ui/card'
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from '@/components/ui/meter'

export function KpiStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  badge,
  meter,
  footerItems = [],
}) {
  return (
    <Card className="justify-between">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardDescription className="text-xs font-medium text-muted-foreground">
            {title}
          </CardDescription>
          <div className="flex items-center gap-1.5">
            {badge}
            {Icon && (
              <div className="flex size-7 items-center justify-center rounded-md border bg-muted/60 text-muted-foreground">
                <Icon aria-hidden="true" className="size-3.5" />
              </div>
            )}
          </div>
        </div>
        <CardTitle className="pt-1 font-heading text-2xl font-semibold tracking-tight tabular-nums">
          {value}
        </CardTitle>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </CardHeader>

      {(meter || footerItems.length > 0) && (
        <CardPanel className="flex flex-col gap-3 pt-0">
          {meter && (
            <Meter max={100} min={0} value={meter.value}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <MeterLabel className="text-muted-foreground">
                  {meter.label}
                </MeterLabel>
                <MeterValue className="font-mono text-foreground tabular-nums" />
              </div>
              <MeterTrack>
                <MeterIndicator />
              </MeterTrack>
            </Meter>
          )}

          {footerItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-2.5 text-xs text-muted-foreground">
              {footerItems.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1">
                  <span>{item.label}:</span>
                  <strong className="font-medium text-foreground tabular-nums">
                    {item.value}
                  </strong>
                </span>
              ))}
            </div>
          )}
        </CardPanel>
      )}
    </Card>
  )
}

export default KpiStatCard
