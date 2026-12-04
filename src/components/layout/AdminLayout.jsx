import { useRef } from 'react'
import {
  ArrowLeftIcon,
  BarChart3Icon,
  MessageSquareHeartIcon,
  MoonIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SunIcon,
  UsersIcon,
} from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ConnectionStatusBadge } from '@/components/feedback/ConnectionStatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/hooks/useAuth'
import { useSocket } from '@/hooks/useSocket'
import { useTheme } from '@/hooks/useTheme'

export function AdminLayout({ children }) {
  const mainRef = useRef(null)
  const { user } = useAuth()
  const { connectionStatus } = useSocket()
  const { resolvedTheme, toggleQuickTheme } = useTheme()

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <button
        className="sr-only focus:not-sr-only focus:fixed focus:inset-s-3 focus:top-3 focus:z-70 focus:rounded-lg focus:border focus:bg-popover focus:px-3 focus:py-1.5 focus:text-xs focus:font-medium focus:text-popover-foreground focus:shadow-md focus:outline-none focus:ring-2 focus:ring-ring"
        onClick={() => mainRef.current?.focus()}
        type="button"
      >
        Skip to admin content
      </button>
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg border bg-muted text-foreground">
              <ShieldCheckIcon aria-hidden="true" className="size-4" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-semibold text-foreground">
                  Admin Console
                </span>
                <Badge size="sm" variant="info">
                  Admin
                </Badge>
              </div>
              <span className="text-[11px] text-muted-foreground">
                {user?.email}
              </span>
            </div>

            <Separator className="mx-1 hidden h-5 sm:block" orientation="vertical" />

            <ConnectionStatusBadge
              className="max-sm:hidden"
              status={connectionStatus}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              onClick={() => toggleQuickTheme()}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              {resolvedTheme === 'dark' ? (
                <SunIcon aria-hidden="true" />
              ) : (
                <MoonIcon aria-hidden="true" />
              )}
            </Button>

            <Button render={<Link to="/settings" />} size="sm" variant="ghost">
              <SettingsIcon aria-hidden="true" />
              <span className="max-sm:hidden">Settings</span>
            </Button>

            <Button render={<Link to="/chat" />} size="sm" variant="outline">
              <ArrowLeftIcon aria-hidden="true" />
              <span>Chat Workspace</span>
            </Button>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-6xl overflow-x-auto px-4 pb-2.5 sm:px-6">
          <SegmentedControl
            aria-label="Admin console sections"
            render={<nav />}
            size="sm"
          >
            <SegmentedControlItem render={<NavLink end to="/admin" />}>
              <BarChart3Icon aria-hidden="true" />
              <span>Analytics Overview</span>
            </SegmentedControlItem>
            <SegmentedControlItem render={<NavLink to="/admin/users" />}>
              <UsersIcon aria-hidden="true" />
              <span>User Directory</span>
            </SegmentedControlItem>
            <SegmentedControlItem render={<NavLink to="/admin/feedback" />}>
              <MessageSquareHeartIcon aria-hidden="true" />
              <span>AI Feedback</span>
            </SegmentedControlItem>
          </SegmentedControl>
        </div>
      </header>

      <main
        ref={mainRef}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 outline-none sm:px-6 sm:py-8"
        tabIndex={-1}
      >
        {children ?? <Outlet />}
      </main>
    </div>
  )
}

export default AdminLayout
