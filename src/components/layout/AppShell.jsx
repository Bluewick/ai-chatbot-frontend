import { useEffect, useRef, useState } from 'react'
import { PanelLeftIcon, PlusIcon } from 'lucide-react'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CommandSearchDialog } from '@/components/chat/CommandSearchDialog'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { Button } from '@/components/ui/button'
import {
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useConversations } from '@/hooks/useConversations'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTheme } from '@/hooks/useTheme'

function CollapsedSidebarControls() {
  const { state, isMobile, toggleSidebar } = useSidebar()
  const navigate = useNavigate()
  const { conversationId } = useParams()

  const showFloatingControls = isMobile || state === 'collapsed'
  if (!showFloatingControls) {
    return null
  }

  return (
    <TooltipProvider>
      <div className="fixed inset-s-3 top-3 z-30 flex items-center gap-1.5">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-label="Open sidebar"
                className="rounded-xl border bg-background/85 shadow-xs backdrop-blur-md"
                onClick={toggleSidebar}
                size="icon-lg"
                type="button"
                variant="ghost"
              />
            }
          >
            <PanelLeftIcon aria-hidden="true" />
          </TooltipTrigger>
          <TooltipPopup side="bottom">Open sidebar (Ctrl+B)</TooltipPopup>
        </Tooltip>

        {conversationId && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  aria-label="New chat"
                  className="rounded-xl border bg-background/85 shadow-xs backdrop-blur-md"
                  onClick={() => navigate('/chat')}
                  size="icon-lg"
                  type="button"
                  variant="ghost"
                />
              }
            >
              <PlusIcon aria-hidden="true" />
            </TooltipTrigger>
            <TooltipPopup side="bottom">New chat</TooltipPopup>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  )
}

export function AppShell({
  activeConversation: activeConversationProp = null,
  children,
}) {
  const { conversationId } = useParams()
  const location = useLocation()
  const { conversations } = useConversations()
  const { chatbotName } = useTheme()
  const mainRef = useRef(null)
  const [commandOpen, setCommandOpen] = useState(false)

  const resolvedConversation =
    activeConversationProp ||
    (conversationId
      ? conversations.find((item) => item.id === conversationId) || null
      : null)

  const isBotsRoute = location.pathname === '/bots'
  useDocumentTitle(
    isBotsRoute
      ? 'AI Bots'
      : resolvedConversation?.title || `Chat with ${chatbotName}`,
  )

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        event.key.toLowerCase() === 'k' &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        setCommandOpen((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <SidebarProvider
      className="h-dvh max-h-dvh overflow-hidden"
      style={{ '--sidebar-width': '17.5rem' }}
    >
      <button
        className="sr-only focus:not-sr-only focus:fixed focus:inset-s-3 focus:top-3 focus:z-70 focus:rounded-lg focus:border focus:bg-popover focus:px-3 focus:py-1.5 focus:text-xs focus:font-medium focus:text-popover-foreground focus:shadow-md focus:outline-none focus:ring-2 focus:ring-ring"
        onClick={() => mainRef.current?.focus()}
        type="button"
      >
        Skip to conversation
      </button>

      <AppSidebar activeConversationId={conversationId || null} />

      <SidebarInset className="relative flex h-dvh max-h-dvh min-w-0 flex-1 flex-col overflow-hidden bg-background">
        <CollapsedSidebarControls />
        <div
          ref={mainRef}
          className="flex min-h-0 flex-1 flex-col overflow-hidden outline-none"
          id="workspace-main-content"
          tabIndex={-1}
        >
          {children ?? <Outlet />}
        </div>
      </SidebarInset>

      <CommandSearchDialog
        onOpenChange={setCommandOpen}
        open={commandOpen}
      />
    </SidebarProvider>
  )
}

export default AppShell
