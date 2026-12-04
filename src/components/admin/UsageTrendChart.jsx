import { useState } from 'react'
import {
  Card,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameFooter,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
} from '@/components/ui/card'
import { RadioGroupPrimitive, RadioPrimitive } from '@/components/ui/radio-group'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control'
import { Skeleton } from '@/components/ui/skeleton'
import {
  formatChartDateLabel,
  formatCompactNumber,
  formatLatency,
  formatNumber,
} from '@/utils/formatDate.util'

const METRIC_OPTIONS = [
  { key: 'total_messages', label: 'Messages' },
  { key: 'tokens_used', label: 'Tokens' },
  { key: 'active_users', label: 'Active Users' },
]

const WINDOW_OPTIONS = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '90d', label: '90D' },
]

export function UsageTrendChart({
  series = [],
  windowValue = '7d',
  onWindowChange,
  isLoading = false,
}) {
  const [selectedMetric, setSelectedMetric] = useState('total_messages')
  const [activeIndex, setActiveIndex] = useState(null)

  const activeMetricConfig =
    METRIC_OPTIONS.find((m) => m.key === selectedMetric) || METRIC_OPTIONS[0]

  const values = series.map((row) => Number(row?.[selectedMetric] || 0))
  const maxValue = Math.max(1, ...values)
  const totalInWindow = values.reduce((sum, val) => sum + val, 0)

  const inspectedRow =
    activeIndex !== null && series[activeIndex]
      ? series[activeIndex]
      : series.at(-1) || null

  const chartWidth = 720
  const chartHeight = 210
  const padTop = 18
  const padBottom = 28
  const padInline = 16
  const plotWidth = chartWidth - padInline * 2
  const plotHeight = chartHeight - padTop - padBottom

  const stepX = series.length > 1 ? plotWidth / series.length : plotWidth
  const barWidth = Math.min(28, Math.max(4, stepX * 0.62))

  const labelStride =
    series.length <= 10 ? 1 : series.length <= 35 ? 5 : 14

  return (
    <CardFrame>
      <CardFrameHeader>
        <CardFrameTitle>Usage & Activity Trends</CardFrameTitle>
        <CardFrameDescription>
          Daily platform volume over the selected reporting window.
        </CardFrameDescription>
        <CardFrameAction>
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              aria-label="Chart metric"
              render={
                <RadioGroupPrimitive
                  onValueChange={setSelectedMetric}
                  value={selectedMetric}
                />
              }
              size="sm"
            >
              {METRIC_OPTIONS.map((metric) => (
                <SegmentedControlItem
                  key={metric.key}
                  render={<RadioPrimitive.Root value={metric.key} />}
                >
                  {metric.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>

            <SegmentedControl
              aria-label="Reporting window"
              render={
                <RadioGroupPrimitive
                  onValueChange={onWindowChange}
                  value={windowValue}
                />
              }
              size="sm"
            >
              {WINDOW_OPTIONS.map((win) => (
                <SegmentedControlItem
                  key={win.value}
                  render={<RadioPrimitive.Root value={win.value} />}
                >
                  {win.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>
        </CardFrameAction>
      </CardFrameHeader>

      <Card>
        <CardPanel className="flex flex-col gap-4 pt-5">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-52 w-full rounded-xl" />
            </div>
          ) : series.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-xs text-muted-foreground">
              No daily usage records available for this window.
            </div>
          ) : (
            <>
              {inspectedRow && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/40 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">
                      {formatChartDateLabel(inspectedRow.date)}
                    </span>
                    <span className="text-muted-foreground">
                      ({inspectedRow.date})
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                    <span>
                      Messages:{' '}
                      <strong className="text-foreground">
                        {formatNumber(inspectedRow.total_messages)}
                      </strong>
                    </span>
                    <span>
                      New chats:{' '}
                      <strong className="text-foreground">
                        {formatNumber(inspectedRow.new_conversations)}
                      </strong>
                    </span>
                    <span>
                      Active users:{' '}
                      <strong className="text-foreground">
                        {formatNumber(inspectedRow.active_users)}
                      </strong>
                    </span>
                    <span>
                      Tokens:{' '}
                      <strong className="text-foreground">
                        {formatCompactNumber(inspectedRow.tokens_used)}
                      </strong>
                    </span>
                    {inspectedRow.avg_latency_ms !== null && (
                      <span>
                        Avg latency:{' '}
                        <strong className="text-foreground">
                          {formatLatency(inspectedRow.avg_latency_ms)}
                        </strong>
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="w-full overflow-x-auto">
                <svg
                  aria-label={`Daily ${activeMetricConfig.label} chart`}
                  className="h-56 w-full min-w-120 select-none"
                  onMouseLeave={() => setActiveIndex(null)}
                  role="img"
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                >
                  {/* Horizontal reference gridlines */}
                  {[0, 0.5, 1].map((ratio) => {
                    const y = padTop + plotHeight * (1 - ratio)
                    return (
                      <g key={ratio}>
                        <line
                          stroke="var(--border)"
                          strokeDasharray={ratio === 0 ? undefined : '4 4'}
                          strokeWidth="1"
                          x1={padInline}
                          x2={chartWidth - padInline}
                          y1={y}
                          y2={y}
                        />
                      </g>
                    )
                  })}

                  {/* Bars */}
                  {series.map((row, idx) => {
                    const rawVal = Number(row?.[selectedMetric] || 0)
                    const barHeight =
                      rawVal > 0
                        ? Math.max(4, (rawVal / maxValue) * plotHeight)
                        : 2
                    const centerX = padInline + stepX * idx + stepX / 2
                    const barX = centerX - barWidth / 2
                    const barY = padTop + plotHeight - barHeight
                    const isHighlighted =
                      activeIndex === idx ||
                      (activeIndex === null && idx === series.length - 1)
                    const showLabel =
                      idx % labelStride === 0 || idx === series.length - 1

                    return (
                      <g
                        key={row.date}
                        className="cursor-pointer outline-none"
                        onBlur={() => setActiveIndex(null)}
                        onFocus={() => setActiveIndex(idx)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        role="group"
                        tabIndex={0}
                      >
                        {/* Invisible full-height hover column */}
                        <rect
                          fill="transparent"
                          height={plotHeight + padBottom}
                          width={stepX}
                          x={padInline + stepX * idx}
                          y={padTop}
                        />
                        <rect
                          fill={
                            rawVal === 0
                              ? 'var(--border)'
                              : isHighlighted
                                ? 'var(--chart-1)'
                                : 'var(--primary)'
                          }
                          fillOpacity={rawVal === 0 ? 0.65 : isHighlighted ? 1 : 0.72}
                          height={barHeight}
                          rx={Math.min(4, barWidth / 2)}
                          width={barWidth}
                          x={barX}
                          y={barY}
                        />
                        {showLabel && (
                          <text
                            fill="var(--muted-foreground)"
                            fontSize="10"
                            textAnchor="middle"
                            x={centerX}
                            y={chartHeight - 8}
                          >
                            {formatChartDateLabel(row.date)}
                          </text>
                        )}
                      </g>
                    )
                  })}
                </svg>
              </div>
            </>
          )}
        </CardPanel>
      </Card>

      <CardFrameFooter className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
        <span>
          Window total ({activeMetricConfig.label}):{' '}
          <strong className="font-medium text-foreground">
            {formatNumber(totalInWindow)}
          </strong>
        </span>
        <span>Peak daily value: {formatNumber(values.length ? Math.max(...values) : 0)}</span>
      </CardFrameFooter>
    </CardFrame>
  )
}

export default UsageTrendChart
