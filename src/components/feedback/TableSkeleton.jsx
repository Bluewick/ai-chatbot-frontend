import { Frame } from '@/components/ui/frame'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

export function TableSkeleton({ rows = 5, columns = 5, className }) {
  return (
    <Frame
      aria-busy="true"
      aria-label="Loading table data"
      className={cn('w-full', className)}
    >
      <Table>
        <TableHeader>
          <TableRow>
            {Array.from({ length: columns }, (_, colIdx) => (
              <TableHead key={colIdx}>
                <Skeleton className="h-3.5 w-20" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }, (_, rowIdx) => (
            <TableRow key={rowIdx}>
              {Array.from({ length: columns }, (_, colIdx) => (
                <TableCell key={colIdx}>
                  <Skeleton
                    className={cn(
                      'h-4',
                      colIdx === 0 ? 'w-36' : colIdx === columns - 1 ? 'w-16' : 'w-24',
                    )}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Frame>
  )
}

export default TableSkeleton
