import {
  ChevronsUpDownIcon,
  LayoutGridIcon,
  LogOutIcon,
  MoonIcon,
  PanelLeftCloseIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SquarePenIcon,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BotAvatar } from '@/components/bots/BotAvatar'
import { ConversationList } from '@/components/chat/ConversationList'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerDescription,
  DrawerHeader,
  DrawerPopup,
  DrawerTitle,
} from '@/components/ui/drawer'
import {
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuLinkItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from '@/components/ui/menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useAuth } from '@/hooks/useAuth'
import { useBots } from '@/hooks/useBots'
import { useTheme } from '@/hooks/useTheme'

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function SidebarInnerContent({
  activeConversationId,
  onNavigateConversation,
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const { toggleSidebar } = useSidebar()
  const { user, isAdmin, logout } = useAuth()
  const { activeBot, bots } = useBots()
  const { chatbotName, resolvedTheme, toggleQuickTheme } = useTheme()
  const isBotsPage = location.pathname === '/bots'

  const handleNewChat = () => {
    navigate('/chat')
    onNavigateConversation?.()
    requestAnimationFrame(() => {
      document.getElementById('chat-prompt-textarea')?.focus()
    })
  }

  return (
    <TooltipProvider>
      <div className="flex h-full min-h-0 flex-col">
        {/* Sidebar Header with Brand + Collapse Button */}
        <div className="flex flex-col gap-3 px-3.5 pt-3.5 pb-2.5">
          <div className="flex items-center justify-between gap-2">
            <Link
              className="flex min-w-0 items-center gap-2.5 rounded-xl py-1 pe-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => onNavigateConversation?.()}
              to="/chat"
            >
              <BotAvatar
                avatarUrl={activeBot?.avatar_url}
                icon={activeBot?.icon}
                name={chatbotName}
                size="sm"
              />
              <span className="truncate font-heading text-[15px] font-semibold tracking-tight text-sidebar-accent-foreground">
                {chatbotName}
              </span>
            </Link>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label="Collapse sidebar"
                    className="rounded-lg text-muted-foreground hover:text-foreground"
                    onClick={toggleSidebar}
                    size="icon"
                    type="button"
                    variant="ghost"
                  />
                }
              >
                <PanelLeftCloseIcon aria-hidden="true" />
              </TooltipTrigger>
              <TooltipPopup side="right">Toggle sidebar (Ctrl+B)</TooltipPopup>
            </Tooltip>
          </div>

          <div className="flex flex-col gap-1.5">
            <Button
              className="w-full justify-start gap-2.5 rounded-xl px-3.5 font-medium"
              onClick={handleNewChat}
              size="lg"
              type="button"
              variant="outline"
            >
              <SquarePenIcon aria-hidden="true" />
              <span>New chat</span>
            </Button>

            <Button
              aria-current={isBotsPage ? 'page' : undefined}
              className="w-full justify-between rounded-xl px-3.5 font-medium"
              onClick={() => onNavigateConversation?.()}
              render={<Link to="/bots" />}
              size="lg"
              variant={isBotsPage ? 'secondary' : 'ghost'}
            >
              <span className="flex items-center gap-2.5">
                <LayoutGridIcon aria-hidden="true" />
                <span>AI Bots</span>
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {bots.length}
              </span>
            </Button>
          </div>
        </div>

        {/* Scrollable Conversation History + Sidebar Search */}
        <ConversationList
          activeConversationId={activeConversationId}
          onSelectConversation={onNavigateConversation}
        />

        {/* Premium User Account Menu Footer */}
        <div className="mt-auto border-t border-sidebar-border p-2.5">
          <SidebarMenu>
            <SidebarMenuItem>
              <Menu>
                <MenuTrigger
                  render={
                    <button
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-start transition-colors outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring data-[popup-open]:bg-sidebar-accent"
                      type="button"
                    />
                  }
                >
                  <Avatar className="size-9 shrink-0 rounded-full border">
                    <AvatarFallback className="rounded-full bg-muted text-xs font-semibold text-foreground">
                      {getInitials(user?.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid min-w-0 flex-1 leading-snug">
                    <span className="truncate text-sm font-medium text-sidebar-accent-foreground">
                      {user?.full_name || 'Account'}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user?.email}
                    </span>
                  </div>
                  <ChevronsUpDownIcon
                    aria-hidden="true"
                    className="ms-auto size-4 shrink-0 text-muted-foreground"
                  />
                </MenuTrigger>

                <MenuPopup
                  align="start"
                  className="w-66 rounded-xl"
                  side="top"
                  sideOffset={8}
                >
                  {/* Clean Identity Summary (No role badge) */}
                  <div className="flex items-center gap-3 px-2.5 py-2">
                    <Avatar className="size-9 shrink-0 rounded-full border">
                      <AvatarFallback className="rounded-full bg-muted text-xs font-semibold text-foreground">
                        {getInitials(user?.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid min-w-0 flex-1 leading-snug">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {user?.full_name || 'Account'}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user?.email}
                      </span>
                    </div>
                  </div>

                  <MenuSeparator className="my-1" />

                  <MenuGroup>
                    <MenuCheckboxItem
                      checked={resolvedTheme === 'dark'}
                      className="min-h-9 rounded-lg px-2.5 py-1.5"
                      closeOnClick={false}
                      onCheckedChange={() => toggleQuickTheme()}
                      variant="switch"
                    >
                      <span className="flex items-center gap-2.5">
                        <MoonIcon
                          aria-hidden="true"
                          className="size-4 text-muted-foreground"
                        />
                        <span>Dark mode</span>
                      </span>
                    </MenuCheckboxItem>

                    <MenuLinkItem
                      className="min-h-9 gap-2.5 rounded-lg px-2.5 py-1.5"
                      onClick={() => onNavigateConversation?.()}
                      render={<Link to="/settings" />}
                    >
                      <SettingsIcon
                        aria-hidden="true"
                        className="text-muted-foreground"
                      />
                      <span>Settings</span>
                    </MenuLinkItem>

                    {isAdmin && (
                      <MenuLinkItem
                        className="min-h-9 gap-2.5 rounded-lg px-2.5 py-1.5"
                        onClick={() => onNavigateConversation?.()}
                        render={<Link to="/admin" />}
                      >
                        <ShieldCheckIcon
                          aria-hidden="true"
                          className="text-muted-foreground"
                        />
                        <span>Admin console</span>
                      </MenuLinkItem>
                    )}
                  </MenuGroup>

                  <MenuSeparator className="my-1" />

                  <MenuItem
                    className="min-h-9 gap-2.5 rounded-lg px-2.5 py-1.5"
                    closeOnClick
                    onClick={() => {
                      onNavigateConversation?.()
                      logout()
                    }}
                    variant="destructive"
                  >
                    <LogOutIcon aria-hidden="true" />
                    <span>Log out</span>
                  </MenuItem>
                </MenuPopup>
              </Menu>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </div>
    </TooltipProvider>
  )
}

export function AppSidebar({ activeConversationId }) {
  const { isMobile, openMobile, setOpenMobile } = useSidebar()

  if (isMobile) {
    return (
      <Drawer
        onOpenChange={setOpenMobile}
        open={openMobile}
        position="left"
      >
        <DrawerPopup className="w-74 max-w-[86vw] bg-sidebar p-0 text-sidebar-foreground">
          <DrawerHeader className="sr-only">
            <DrawerTitle>Conversations navigation</DrawerTitle>
            <DrawerDescription>
              Browse, search, and manage your AI chat history.
            </DrawerDescription>
          </DrawerHeader>
          <SidebarInnerContent
            activeConversationId={activeConversationId}
            onNavigateConversation={() => setOpenMobile(false)}
          />
        </DrawerPopup>
      </Drawer>
    )
  }

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="sr-only">
        <span>Conversations navigation</span>
      </SidebarHeader>
      <SidebarContent className="overflow-hidden p-0">
        <SidebarInnerContent activeConversationId={activeConversationId} />
      </SidebarContent>
      <SidebarFooter className="hidden" />
      <SidebarRail />
    </Sidebar>
  )
}

export default AppSidebar
