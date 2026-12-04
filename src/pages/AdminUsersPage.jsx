import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircleIcon,
  RefreshCwIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react'
import { UserModerationDialog } from '@/components/admin/UserModerationDialog'
import { UsersTable } from '@/components/admin/UsersTable'
import { PageHeader } from '@/components/common/PageHeader'
import { PaginationBar } from '@/components/common/PaginationBar'
import { TableSkeleton } from '@/components/feedback/TableSkeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { listAdminUsers, updateAdminUserStatus } from '@/services/admin.service'
import { getErrorMessage } from '@/utils/error.util'

const ROLE_FILTER_ITEMS = [
  { value: 'all', label: 'All Roles' },
  { value: 'user', label: 'Users' },
  { value: 'admin', label: 'Admins' },
]

const STATUS_FILTER_ITEMS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'true', label: 'Active Only' },
  { value: 'false', label: 'Inactive Only' },
]

export function AdminUsersPage() {
  useDocumentTitle('User Directory · Admin')
  const { user: currentAdmin } = useAuth()
  const toast = useToast()

  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(searchInput, 280)
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)

  const [users, setUsers] = useState([])
  const [meta, setMeta] = useState({
    page: 1,
    limit: 20,
    total: 0,
    total_pages: 1,
  })
  const [loadedKey, setLoadedKey] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const [togglingUserId, setTogglingUserId] = useState(null)
  const [moderationTarget, setModerationTarget] = useState(null)

  const queryKey = `${page}:${limit}:${debouncedSearch.trim()}:${roleFilter}:${statusFilter}`
  const isLoading = loadedKey !== queryKey

  useEffect(() => {
    let active = true

    listAdminUsers({
      page,
      limit,
      q: debouncedSearch,
      role: roleFilter,
      is_active: statusFilter,
    })
      .then((res) => {
        if (!active) return
        setUsers(res.users)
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
  }, [debouncedSearch, limit, page, queryKey, roleFilter, statusFilter])

  const handleManualRefresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      const res = await listAdminUsers({
        page,
        limit,
        q: debouncedSearch,
        role: roleFilter,
        is_active: statusFilter,
      })
      setUsers(res.users)
      setMeta(res.meta)
      setError(null)
      setLoadedKey(queryKey)
    } catch (err) {
      setError(err)
    } finally {
      setIsRefreshing(false)
    }
  }, [debouncedSearch, limit, page, queryKey, roleFilter, statusFilter])

  const reconcileUpdatedUser = useCallback((updatedUser) => {
    if (!updatedUser?.id) return
    setUsers((prev) =>
      prev.map((row) =>
        row.id === updatedUser.id ? { ...row, ...updatedUser } : row,
      ),
    )
  }, [])

  const handleQuickToggleActive = async (targetUser, nextActive) => {
    if (!targetUser?.id || togglingUserId) return
    setTogglingUserId(targetUser.id)

    try {
      const updated = await updateAdminUserStatus(targetUser.id, {
        is_active: nextActive,
      })
      if (updated) {
        reconcileUpdatedUser(updated)
      }
      toast.success(
        nextActive ? 'User activated' : 'User deactivated',
        `${targetUser.full_name} is now ${nextActive ? 'active' : 'inactive'}.`,
      )
    } catch (err) {
      toast.error('Update failed', getErrorMessage(err))
    } finally {
      setTogglingUserId(null)
    }
  }

  const clearFilters = () => {
    setSearchInput('')
    setRoleFilter('all')
    setStatusFilter('all')
    setPage(1)
  }

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    roleFilter !== 'all' ||
    statusFilter !== 'all'

  const selectedRoleItem =
    ROLE_FILTER_ITEMS.find((item) => item.value === roleFilter) ||
    ROLE_FILTER_ITEMS[0]
  const selectedStatusItem =
    STATUS_FILTER_ITEMS.find((item) => item.value === statusFilter) ||
    STATUS_FILTER_ITEMS[0]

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
        description="Search accounts, review conversation volume, and manage roles or account activation."
        title="User Directory"
      />

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:max-w-xs">
          <InputGroup>
            <InputGroupInput
              aria-label="Search users by name or email"
              onChange={(e) => {
                setSearchInput(e.target.value)
                setPage(1)
              }}
              placeholder="Search name or email..."
              size="sm"
              type="search"
              value={searchInput}
            />
            <InputGroupAddon align="inline-start">
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            {searchInput.length > 0 && (
              <InputGroupAddon align="inline-end">
                <Button
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchInput('')
                    setPage(1)
                  }}
                  size="icon-xs"
                  type="button"
                  variant="ghost"
                >
                  <XIcon aria-hidden="true" />
                </Button>
              </InputGroupAddon>
            )}
          </InputGroup>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            items={ROLE_FILTER_ITEMS}
            itemToStringValue={(item) => item.value}
            onValueChange={(item) => {
              setRoleFilter(item?.value ?? item ?? 'all')
              setPage(1)
            }}
            value={selectedRoleItem}
          >
            <SelectTrigger aria-label="Filter by role" className="w-34" size="sm">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectPopup>
              {ROLE_FILTER_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>

          <Select
            items={STATUS_FILTER_ITEMS}
            itemToStringValue={(item) => item.value}
            onValueChange={(item) => {
              setStatusFilter(item?.value ?? item ?? 'all')
              setPage(1)
            }}
            value={selectedStatusItem}
          >
            <SelectTrigger
              aria-label="Filter by active status"
              className="w-36"
              size="sm"
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectPopup>
              {STATUS_FILTER_ITEMS.map((item) => (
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
          <AlertTitle>Unable to load users</AlertTitle>
          <AlertDescription>{getErrorMessage(error)}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <TableSkeleton columns={6} rows={6} />
      ) : (
        <>
          <UsersTable
            currentAdminId={currentAdmin?.id || null}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            onOpenManageDialog={setModerationTarget}
            onQuickToggleActive={handleQuickToggleActive}
            togglingUserId={togglingUserId}
            users={users}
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

      <UserModerationDialog
        key={moderationTarget?.id || 'user-moderation-dialog'}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setModerationTarget(null)
        }}
        onUserUpdated={reconcileUpdatedUser}
        open={Boolean(moderationTarget)}
        targetUser={moderationTarget}
      />
    </div>
  )
}

export default AdminUsersPage
