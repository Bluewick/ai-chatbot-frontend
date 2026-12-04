import { useCallback, useEffect, useState } from 'react'
import { AlertCircleIcon, RefreshCwIcon } from 'lucide-react'
import { FeedbackAuditList } from '@/components/admin/FeedbackAuditList'
import { PageHeader } from '@/components/common/PageHeader'
import { PaginationBar } from '@/components/common/PaginationBar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Frame } from '@/components/ui/frame'
import { RadioGroupPrimitive, RadioPrimitive } from '@/components/ui/radio-group'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control'
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { listAdminFeedback } from '@/services/admin.service'
import { getErrorMessage } from '@/utils/error.util'

const SENTIMENT_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'positive', label: 'Positive' },
  { value: 'negative', label: 'Negative' },
]

const RATING_FILTER_ITEMS = [
  { value: 'all', label: 'Any Score' },
  { value: '-1', label: 'Needs Work (-1)' },
  { value: '5', label: '5 Stars' },
  { value: '4', label: '4 Stars' },
  { value: '3', label: '3 Stars' },
  { value: '2', label: '2 Stars' },
  { value: '1', label: '1 Star' },
]

export function AdminFeedbackPage() {
  useDocumentTitle('AI Feedback Audit · Admin')
  const [sentiment, setSentiment] = useState('all')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)

  const [feedbackItems, setFeedbackItems] = useState([])
  const [meta, setMeta] = useState({
    page: 1,
    limit: 20,
    total: 0,
    total_pages: 1,
  })
  const [loadedKey, setLoadedKey] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const queryKey = `${page}:${limit}:${sentiment}:${ratingFilter}`
  const isLoading = loadedKey !== queryKey

  useEffect(() => {
    let active = true

    listAdminFeedback({
      page,
      limit,
      sentiment,
      rating: ratingFilter,
    })
      .then((res) => {
        if (!active) return
        setFeedbackItems(res.feedback)
        setMeta(res.meta)
        setError(null)
        setLoadedKey(queryKey)
      })
      .catch((err) => {
        if (!active) return
        setError(err)
        setLoadedKey(queryKey)
      })

    return () => {
      active = false
    }
  }, [limit, page, queryKey, ratingFilter, sentiment])

  const handleManualRefresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      const res = await listAdminFeedback({
        page,
        limit,
        sentiment,
        rating: ratingFilter,
      })
      setFeedbackItems(res.feedback)
      setMeta(res.meta)
      setError(null)
      setLoadedKey(queryKey)
    } catch (err) {
      setError(err)
    } finally {
      setIsRefreshing(false)
    }
  }, [limit, page, queryKey, ratingFilter, sentiment])

  const clearFilters = () => {
    setSentiment('all')
    setRatingFilter('all')
    setPage(1)
  }

  const hasActiveFilters = sentiment !== 'all' || ratingFilter !== 'all'
  const selectedRatingItem =
    RATING_FILTER_ITEMS.find((item) => item.value === ratingFilter) ||
    RATING_FILTER_ITEMS[0]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        actions={
          <Button
            loading={isRefreshing}
            onClick={handleManualRefresh}
            size="sm"
            type="button"
            variant="outline"
          >
            <RefreshCwIcon aria-hidden="true" />
            Refresh
          </Button>
        }
        description="Evaluate user ratings, written feedback comments, and AI response performance."
        title="AI Feedback Audit"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          aria-label="Filter feedback by sentiment"
          render={
            <RadioGroupPrimitive
              onValueChange={(nextVal) => {
                setSentiment(nextVal)
                setPage(1)
              }}
              value={sentiment}
            />
          }
          size="sm"
        >
          {SENTIMENT_OPTIONS.map((opt) => (
            <SegmentedControlItem
              key={opt.value}
              render={<RadioPrimitive.Root value={opt.value} />}
            >
              {opt.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>

        <div className="flex items-center gap-2">
          <Select
            items={RATING_FILTER_ITEMS}
            itemToStringValue={(item) => item.value}
            onValueChange={(item) => {
              setRatingFilter(item?.value ?? item ?? 'all')
              setPage(1)
            }}
            value={selectedRatingItem}
          >
            <SelectTrigger
              aria-label="Filter by exact rating score"
              className="w-40"
              size="sm"
            >
              <SelectValue placeholder="Score" />
            </SelectTrigger>
            <SelectPopup>
              {RATING_FILTER_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>

          {hasActiveFilters && (
            <Button
              onClick={clearFilters}
              size="sm"
              type="button"
              variant="ghost"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {error && (
        <Alert variant="error">
          <AlertCircleIcon aria-hidden="true" />
          <AlertTitle>Unable to load feedback feed</AlertTitle>
          <AlertDescription>{getErrorMessage(error)}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <Frame className="flex flex-col gap-1.5 p-1.5">
          {Array.from({ length: 4 }, (_, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-3 rounded-xl border bg-card p-5"
            >
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-56" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ))}
        </Frame>
      ) : (
        <>
          <FeedbackAuditList
            hasActiveFilters={hasActiveFilters}
            items={feedbackItems}
            onClearFilters={clearFilters}
          />

          <PaginationBar
            limit={meta.limit || limit}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit)
              setPage(1)
            }}
            onPageChange={setPage}
            page={meta.page || page}
            total={meta.total || 0}
            totalPages={meta.total_pages || 1}
          />
        </>
      )}
    </div>
  )
}

export default AdminFeedbackPage
