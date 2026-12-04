import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircleIcon,
  CpuIcon,
  MessageSquareIcon,
  RefreshCwIcon,
  ThumbsUpIcon,
  UsersIcon,
} from 'lucide-react'
import { KpiStatCard } from '@/components/admin/KpiStatCard'
import { UsageTrendChart } from '@/components/admin/UsageTrendChart'
import { PageHeader } from '@/components/common/PageHeader'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Frame } from '@/components/ui/frame'
import { Skeleton } from '@/components/ui/skeleton'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import {
  getAdminAnalyticsOverview,
  getAdminUsageAnalytics,
} from '@/services/admin.service'
import { getErrorMessage } from '@/utils/error.util'
import {
  formatCompactNumber,
  formatLatency,
  formatNumber,
} from '@/utils/formatDate.util'

export function AdminOverviewPage() {
  useDocumentTitle('Admin Analytics')
  const [overview, setOverview] = useState(null)
  const [overviewLoaded, setOverviewLoaded] = useState(false)
  const [overviewError, setOverviewError] = useState(null)

  const [windowValue, setWindowValue] = useState('7d')
  const [usageSeries, setUsageSeries] = useState([])
  const [loadedWindowKey, setLoadedWindowKey] = useState(null)

  const [isManualRefresh, setIsManualRefresh] = useState(false)

  useEffect(() => {
    let active = true
    getAdminAnalyticsOverview()
      .then((data) => {
        if (!active) return
        setOverview(data)
        setOverviewError(null)
        setOverviewLoaded(true)
      })
      .catch((err) => {
        if (!active) return
        setOverviewError(err)
        setOverviewLoaded(true)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    getAdminUsageAnalytics({ window: windowValue })
      .then((res) => {
        if (!active) return
        setUsageSeries(res.series)
        setLoadedWindowKey(windowValue)
      })
      .catch(() => {
        if (!active) return
        setUsageSeries([])
        setLoadedWindowKey(windowValue)
      })

    return () => {
      active = false
    }
  }, [windowValue])

  const handleRefresh = useCallback(async () => {
    setIsManualRefresh(true)
    try {
      const [nextOverview, nextUsage] = await Promise.all([
        getAdminAnalyticsOverview(),
        getAdminUsageAnalytics({ window: windowValue }),
      ])
      setOverview(nextOverview)
      setUsageSeries(nextUsage.series)
      setOverviewError(null)
      setLoadedWindowKey(windowValue)
    } catch (err) {
      setOverviewError(err)
    } finally {
      setIsManualRefresh(false)
    }
  }, [windowValue])

  const users = overview?.users || {}
  const conversations = overview?.conversations || {}
  const messages = overview?.messages || {}
  const feedback = overview?.feedback || {}

  const isLoadingUsage = loadedWindowKey !== windowValue || isManualRefresh

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          <Button
            loading={isManualRefresh}
            onClick={handleRefresh}
            size="sm"
            type="button"
            variant="outline"
          >
            <RefreshCwIcon aria-hidden="true" />
            Refresh
          </Button>
        }
        description="Monitor platform adoption, Gemini token consumption, response latency, and user satisfaction."
        title="Platform Analytics"
      />

      {overviewError && (
        <Alert variant="error">
          <AlertCircleIcon aria-hidden="true" />
          <AlertTitle>Could not load analytics overview</AlertTitle>
          <AlertDescription>{getErrorMessage(overviewError)}</AlertDescription>
        </Alert>
      )}

      {!overviewLoaded ? (
        <Frame className="grid grid-cols-1 gap-1.5 p-1.5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-3 rounded-xl border bg-card p-5"
            >
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </Frame>
      ) : (
        <Frame className="grid grid-cols-1 gap-1.5 p-1.5 sm:grid-cols-2 lg:grid-cols-4">
          <KpiStatCard
            badge={
              users.new_last_7d > 0 ? (
                <Badge size="sm" variant="success">
                  +{formatNumber(users.new_last_7d)} 7d
                </Badge>
              ) : null
            }
            footerItems={[
              { label: 'Active', value: formatNumber(users.active) },
              { label: 'Inactive', value: formatNumber(users.inactive) },
              { label: 'Admins', value: formatNumber(users.admins) },
            ]}
            icon={UsersIcon}
            subtitle="Registered accounts"
            title="Total Users"
            value={formatNumber(users.total)}
          />

          <KpiStatCard
            badge={
              conversations.new_last_7d > 0 ? (
                <Badge size="sm" variant="info">
                  +{formatNumber(conversations.new_last_7d)} 7d
                </Badge>
              ) : null
            }
            footerItems={[
              {
                label: 'Active',
                value: formatNumber(
                  Math.max(
                    0,
                    (conversations.total || 0) - (conversations.archived || 0),
                  ),
                ),
              },
              { label: 'Archived', value: formatNumber(conversations.archived) },
            ]}
            icon={MessageSquareIcon}
            subtitle={`${formatNumber(messages.total)} total messages exchanged`}
            title="Conversations"
            value={formatNumber(conversations.total)}
          />

          <KpiStatCard
            footerItems={[
              {
                label: 'Prompt',
                value: formatCompactNumber(messages.prompt_tokens),
              },
              {
                label: 'Completion',
                value: formatCompactNumber(messages.completion_tokens),
              },
              {
                label: 'Avg latency',
                value: formatLatency(messages.avg_latency_ms) || '—',
              },
            ]}
            icon={CpuIcon}
            subtitle={`${formatNumber(messages.ai_responses)} AI replies generated`}
            title="Total Tokens Used"
            value={formatCompactNumber(messages.total_tokens)}
          />

          <KpiStatCard
            footerItems={[
              { label: 'Positive', value: formatNumber(feedback.positive) },
              { label: 'Negative', value: formatNumber(feedback.negative) },
            ]}
            icon={ThumbsUpIcon}
            meter={{
              label: 'Positive sentiment',
              value: Math.round(feedback.positive_rate_percent || 0),
            }}
            subtitle={
              feedback.avg_positive_score
                ? `Avg star score: ${Number(feedback.avg_positive_score).toFixed(1)} / 5`
                : 'No star ratings recorded yet'
            }
            title="Feedback Quality"
            value={`${Math.round(feedback.positive_rate_percent || 0)}%`}
          />
        </Frame>
      )}

      <UsageTrendChart
        isLoading={isLoadingUsage}
        onWindowChange={setWindowValue}
        series={usageSeries}
        windowValue={windowValue}
      />
    </div>
  )
}

export default AdminOverviewPage
