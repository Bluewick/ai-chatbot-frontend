import { ArrowLeftIcon, ShieldAlertIcon } from 'lucide-react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { WorkspaceBootSkeleton } from '@/components/feedback/ChatSkeleton'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Frame } from '@/components/ui/frame'
import { useAuth } from '@/hooks/useAuth'

export function ProtectedRoute({ roles, children }) {
  const { isInitializing, isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return <WorkspaceBootSkeleton />
  }

  if (!isAuthenticated) {
    return <Navigate replace state={{ from: location }} to="/login" />
  }

  if (
    Array.isArray(roles) &&
    roles.length > 0 &&
    !roles.includes(user?.role)
  ) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background p-6">
        <Frame className="w-full max-w-md bg-card">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ShieldAlertIcon aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Administrator Access Required</EmptyTitle>
              <EmptyDescription>
                Your account does not have permission to view this administrative
                section.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button render={<Link to="/chat" />} variant="outline">
                <ArrowLeftIcon aria-hidden="true" />
                Back to Chat Workspace
              </Button>
            </EmptyContent>
          </Empty>
        </Frame>
      </div>
    )
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
