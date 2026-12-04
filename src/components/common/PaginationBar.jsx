import { Button } from '@/components/ui/button'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/utils/formatDate.util'

const DEFAULT_PAGE_SIZE_ITEMS = [
  { label: '10 / page', value: '10' },
  { label: '20 / page', value: '20' },
  { label: '50 / page', value: '50' },
]

function buildPageRange(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1)
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, 'ellipsis', totalPages]
  }

  if (currentPage >= totalPages - 2) {
    return [
      1,
      'ellipsis',
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ]
  }

  return [
    1,
    'ellipsis-start',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis-end',
    totalPages,
  ]
}

export function PaginationBar({
  page = 1,
  limit = 20,
  total = 0,
  totalPages = 1,
  onPageChange,
  onLimitChange,
  className,
}) {
  const safeTotalPages = Math.max(1, totalPages)
  const safePage = Math.min(Math.max(1, page), safeTotalPages)

  const startItem = total === 0 ? 0 : (safePage - 1) * limit + 1
  const endItem = Math.min(safePage * limit, total)
  const pages = buildPageRange(safePage, safeTotalPages)

  const selectedLimitItem =
    DEFAULT_PAGE_SIZE_ITEMS.find((item) => item.value === String(limit)) ||
    DEFAULT_PAGE_SIZE_ITEMS[1]

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row',
        className,
      )}
    >
      <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
        <span>
          {total > 0
            ? `Showing ${formatNumber(startItem)}–${formatNumber(endItem)} of ${formatNumber(total)}`
            : 'No records'}
        </span>
        {typeof onLimitChange === 'function' && (
          <Select
            items={DEFAULT_PAGE_SIZE_ITEMS}
            itemToStringValue={(item) => item.value}
            onValueChange={(nextItem) => {
              const parsed = Number.parseInt(nextItem?.value ?? nextItem, 10)
              if (!Number.isNaN(parsed)) {
                onLimitChange(parsed)
              }
            }}
            value={selectedLimitItem}
          >
            <SelectTrigger aria-label="Rows per page" className="w-28" size="sm">
              <SelectValue placeholder="Rows" />
            </SelectTrigger>
            <SelectPopup>
              {DEFAULT_PAGE_SIZE_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        )}
      </div>

      {safeTotalPages > 1 && (
        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => onPageChange?.(safePage - 1)}
                render={
                  <Button
                    disabled={safePage <= 1}
                    size="sm"
                    variant="ghost"
                  />
                }
              />
            </PaginationItem>

            {pages.map((entry) =>
              typeof entry === 'string' ? (
                <PaginationItem key={entry}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={entry}>
                  <PaginationLink
                    isActive={entry === safePage}
                    onClick={() => onPageChange?.(entry)}
                    render={
                      <Button
                        size="icon-sm"
                        variant={entry === safePage ? 'outline' : 'ghost'}
                      />
                    }
                  >
                    {entry}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}

            <PaginationItem>
              <PaginationNext
                onClick={() => onPageChange?.(safePage + 1)}
                render={
                  <Button
                    disabled={safePage >= safeTotalPages}
                    size="sm"
                    variant="ghost"
                  />
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}

export default PaginationBar
