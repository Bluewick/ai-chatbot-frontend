import { useId } from 'react'
import { SlidersHorizontalIcon, UsersIcon } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CardFrame } from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  formatDateTime,
  formatNumber,
  formatRelativeTime,
} from '@/utils/formatDate.util'

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function UsersTable({
  users = [],
  currentAdminId = null,
  togglingUserId = null,
  hasActiveFilters = false,
  onQuickToggleActive,
  onOpenManageDialog,
  onClearFilters,
}) {
  const captionId = useId()

  return (
    <TooltipProvider>
      <CardFrame>
        <div
          aria-labelledby={captionId}
          className="overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:-outline-offset-2"
          role="region"
          tabIndex={0}
        >
          <Table variant="card">
            <TableCaption className="sr-only" id={captionId}>
              Registered platform users and moderation status
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">User</TableHead>
                <TableHead scope="col">Role</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col">Usage</TableHead>
                <TableHead scope="col">Last Login</TableHead>
                <TableHead className="text-end" scope="col">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Empty className="py-8">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <UsersIcon aria-hidden="true" />
                        </EmptyMedia>
                        <EmptyTitle className="text-sm">
                          No matching users
                        </EmptyTitle>
                        <EmptyDescription>
                          {hasActiveFilters
                            ? 'No user accounts matched the current search or filter criteria.'
                            : 'No registered accounts found.'}
                        </EmptyDescription>
                      </EmptyHeader>
                      {hasActiveFilters && (
                        <EmptyContent>
                          <Button
                            onClick={onClearFilters}
                            size="xs"
                            type="button"
                            variant="outline"
                          >
                            Clear Filters
                          </Button>
                        </EmptyContent>
                      )}
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((rowUser) => {
                  const isSelf = rowUser.id === currentAdminId
                  const isRowPending = togglingUserId === rowUser.id

                  return (
                    <TableRow key={rowUser.id}>
                      <TableHead className="min-w-52 font-normal" scope="row">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar className="size-8 shrink-0 rounded-lg">
                            <AvatarFallback className="rounded-lg text-xs font-medium">
                              {getInitials(rowUser.full_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex min-w-0 flex-col">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-semibold text-foreground">
                                {rowUser.full_name}
                              </span>
                              {isSelf && (
                                <Badge size="sm" variant="secondary">
                                  You
                                </Badge>
                              )}
                            </div>
                            <span className="truncate text-xs text-muted-foreground">
                              {rowUser.email}
                            </span>
                          </div>
                        </div>
                      </TableHead>

                      <TableCell>
                        <Badge
                          size="sm"
                          variant={
                            rowUser.role === 'admin' ? 'info' : 'outline'
                          }
                        >
                          {rowUser.role}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          {isSelf ? (
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <span className="inline-flex" tabIndex={0} />
                                }
                              >
                                <Switch checked={rowUser.is_active} disabled />
                              </TooltipTrigger>
                              <TooltipPopup>
                                Administrators cannot deactivate their own
                                account
                              </TooltipPopup>
                            </Tooltip>
                          ) : (
                            <Switch
                              aria-label={`Toggle active status for ${rowUser.full_name}`}
                              checked={Boolean(rowUser.is_active)}
                              disabled={isRowPending}
                              onCheckedChange={(checked) =>
                                onQuickToggleActive?.(rowUser, checked)
                              }
                            />
                          )}

                          {isRowPending ? (
                            <Spinner className="size-3.5" />
                          ) : (
                            <Badge
                              size="sm"
                              variant={rowUser.is_active ? 'success' : 'error'}
                            >
                              {rowUser.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                        {formatNumber(rowUser.conversation_count)} chats ·{' '}
                        {formatNumber(rowUser.message_count)} msgs
                      </TableCell>

                      <TableCell
                        className="text-xs text-muted-foreground"
                        title={formatDateTime(rowUser.last_login_at)}
                      >
                        {rowUser.last_login_at
                          ? formatRelativeTime(rowUser.last_login_at)
                          : 'Never'}
                      </TableCell>

                      <TableCell className="text-end">
                        {isSelf ? (
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <span className="inline-flex" tabIndex={0} />
                              }
                            >
                              <Button disabled size="xs" variant="outline">
                                <SlidersHorizontalIcon aria-hidden="true" />
                                Manage
                              </Button>
                            </TooltipTrigger>
                            <TooltipPopup>
                              You cannot modify your own admin role or status
                            </TooltipPopup>
                          </Tooltip>
                        ) : (
                          <Button
                            onClick={() => onOpenManageDialog?.(rowUser)}
                            size="xs"
                            type="button"
                            variant="outline"
                          >
                            <SlidersHorizontalIcon aria-hidden="true" />
                            Manage
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardFrame>
    </TooltipProvider>
  )
}

export default UsersTable
