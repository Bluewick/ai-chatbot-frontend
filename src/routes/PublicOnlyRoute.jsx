import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { WorkspaceBootSkeleton } from '@/components/feedback/ChatSkeleton'
import { useAuth } from '@/hooks/useAuth'

export function PublicOnlyRoute({ children }) {
  const { isInitializing, isAuthenticated } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return <WorkspaceBootSkeleton />
  }

  if (isAuthenticated) {
    const redirectTarget = location.state?.from?.pathname || '/chat'
    return <Navigate replace to={redirectTarget} />
  }

  return children ?? <Outlet />
}

export default PublicOnlyRoute
