import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/useToast'
import { updateAdminUserStatus } from '@/services/admin.service'
import { getErrorMessage } from '@/utils/error.util'

const ROLE_ITEMS = [
  { value: 'user', label: 'Standard User' },
  { value: 'admin', label: 'Administrator' },
]

export function UserModerationDialog({
  targetUser,
  open,
  onOpenChange,
  onUserUpdated,
}) {
  const switchId = useId()
  const toast = useToast()

  const [role, setRole] = useState(() => targetUser?.role || 'user')
  const [isActive, setIsActive] = useState(() =>
    Boolean(targetUser?.is_active ?? true),
  )
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const selectedRoleItem =
    ROLE_ITEMS.find((item) => item.value === role) || ROLE_ITEMS[0]

  const isDirty =
    Boolean(targetUser) &&
    (role !== targetUser.role || isActive !== Boolean(targetUser.is_active))

  const handleOpenChange = (nextOpen) => {
    if (saving) return
    onOpenChange?.(nextOpen)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!targetUser?.id || !isDirty) {
      onOpenChange?.(false)
      return
    }

    setError(null)
    setSaving(true)

    try {
      const updated = await updateAdminUserStatus(targetUser.id, {
        role,
        is_active: isActive,
      })
      if (updated) {
        onUserUpdated?.(updated)
      }
      toast.success(
        'User updated',
        `Saved access settings for ${targetUser.full_name}.`,
      )
      onOpenChange?.(false)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update user status.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogPopup className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Manage user access</DialogTitle>
          <DialogDescription>
            Update role permissions and account activation for{' '}
            <strong className="font-medium text-foreground">
              {targetUser?.full_name}
            </strong>{' '}
            ({targetUser?.email}).
          </DialogDescription>
        </DialogHeader>

        <form className="contents" noValidate onSubmit={handleSubmit}>
          <DialogPanel className="flex flex-col gap-4">
            <Field invalid={Boolean(error)} name="role">
              <FieldLabel>Account Role</FieldLabel>
              <Select
                disabled={saving}
                items={ROLE_ITEMS}
                itemToStringValue={(item) => item.value}
                onValueChange={(nextItem) => {
                  const val = nextItem?.value ?? nextItem
                  if (val === 'user' || val === 'admin') {
                    setRole(val)
                  }
                }}
                value={selectedRoleItem}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectPopup>
                  {ROLE_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
              {error && <FieldError>{error}</FieldError>}
            </Field>

            <div className="flex items-center justify-between gap-4 rounded-xl border bg-muted/40 p-3.5">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor={switchId}>Account Active</Label>
                <p className="text-xs text-muted-foreground">
                  Inactive users cannot sign in or connect to live chat streams.
                </p>
              </div>
              <Switch
                checked={isActive}
                disabled={saving}
                id={switchId}
                onCheckedChange={setIsActive}
              />
            </div>
          </DialogPanel>

          <DialogFooter>
            <DialogClose
              render={
                <Button disabled={saving} type="button" variant="ghost" />
              }
            >
              Cancel
            </DialogClose>
            <Button disabled={!isDirty || saving} loading={saving} type="submit">
              {saving ? 'Saving...' : 'Save Access'}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  )
}

export default UserModerationDialog
