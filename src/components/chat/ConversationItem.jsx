import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  EllipsisIcon,
  PencilIcon,
  Trash2Icon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from '@/components/ui/menu'
import { cn } from '@/lib/utils'

export function ConversationItem({
  conversation,
  isActive = false,
  isArchiving = false,
  onSelect,
  onRequestRename,
  onToggleArchive,
  onRequestDelete,
}) {
  return (
    <li className="group/conv relative flex min-w-0 items-center">
      <Link
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          'flex h-9.5 min-w-0 flex-1 items-center gap-2 rounded-xl px-3 pe-9 text-start text-[13.5px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:-outline-offset-2',
          isActive
            ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
            : 'text-sidebar-foreground hover:bg-sidebar-accent/72 hover:text-sidebar-accent-foreground',
        )}
        onClick={() => onSelect?.(conversation)}
        to={`/chat/${conversation.id}`}
      >
        {conversation.is_archived && (
          <ArchiveIcon
            aria-hidden="true"
            className="size-3.5 shrink-0 opacity-64"
          />
        )}
        <span className="min-w-0 flex-1 truncate">{conversation.title}</span>
      </Link>

      <div className="absolute inset-e-1.5 top-1/2 -translate-y-1/2">
        <Menu>
          <MenuTrigger
            render={
              <Button
                aria-label={`Actions for ${conversation.title}`}
                className={cn(
                  'rounded-lg text-muted-foreground hover:text-foreground',
                  isActive
                    ? 'opacity-100'
                    : 'opacity-100 md:opacity-0 md:group-focus-within/conv:opacity-100 md:group-hover/conv:opacity-100 md:data-[popup-open]:opacity-100',
                )}
                disabled={isArchiving}
                size="icon-sm"
                type="button"
                variant="ghost"
              />
            }
          >
            <EllipsisIcon aria-hidden="true" />
          </MenuTrigger>

          <MenuPopup align="end" className="w-44 rounded-xl" sideOffset={4}>
            <MenuItem
              className="min-h-8.5 rounded-lg px-2.5"
              closeOnClick
              onClick={() => onRequestRename?.(conversation)}
            >
              <PencilIcon aria-hidden="true" />
              <span>Rename</span>
            </MenuItem>

            <MenuItem
              className="min-h-8.5 rounded-lg px-2.5"
              closeOnClick
              onClick={() => onToggleArchive?.(conversation)}
            >
              {conversation.is_archived ? (
                <>
                  <ArchiveRestoreIcon aria-hidden="true" />
                  <span>Restore chat</span>
                </>
              ) : (
                <>
                  <ArchiveIcon aria-hidden="true" />
                  <span>Archive</span>
                </>
              )}
            </MenuItem>

            <MenuSeparator className="my-1" />

            <MenuItem
              className="min-h-8.5 rounded-lg px-2.5"
              closeOnClick
              onClick={() => onRequestDelete?.(conversation)}
              variant="destructive"
            >
              <Trash2Icon aria-hidden="true" />
              <span>Delete</span>
            </MenuItem>
          </MenuPopup>
        </Menu>
      </div>
    </li>
  )
}

export default ConversationItem
