import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { WorkspaceBootSkeleton } from '@/components/feedback/ChatSkeleton'
import { AppShell } from '@/components/layout/AppShell'
import { useAuth } from '@/hooks/useAuth'
import { ChatWorkspacePage } from '@/pages/ChatWorkspacePage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { PublicOnlyRoute } from '@/routes/PublicOnlyRoute'

const BotsPage = lazy(() => import('@/pages/BotsPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const AdminLayout = lazy(() => import('@/components/layout/AdminLayout'))
const AdminOverviewPage = lazy(() => import('@/pages/AdminOverviewPage'))
const AdminUsersPage = lazy(() => import('@/pages/AdminUsersPage'))
const AdminFeedbackPage = lazy(() => import('@/pages/AdminFeedbackPage'))

function RootRedirect() {
  const { isInitializing, isAuthenticated } = useAuth()
  if (isInitializing) {
    return <WorkspaceBootSkeleton />
  }
  return <Navigate replace to={isAuthenticated ? '/chat' : '/login'} />
}

export function AppRoutes() {
  return (
    <Suspense fallback={<WorkspaceBootSkeleton />}>
      <Routes>
        <Route element={<RootRedirect />} path="/" />

        {/* Public-only authentication routes */}
        <Route element={<PublicOnlyRoute />}>
          <Route element={<LoginPage />} path="/login" />
          <Route element={<RegisterPage />} path="/register" />
        </Route>

        {/* Protected user & admin workspace routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route element={<ChatWorkspacePage />} path="/chat" />
            <Route
              element={<ChatWorkspacePage />}
              path="/chat/:conversationId"
            />
            <Route element={<BotsPage />} path="/bots" />
          </Route>
          <Route element={<SettingsPage />} path="/settings" />
        </Route>

        {/* Role-gated administrator console routes */}
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route element={<AdminLayout />}>
            <Route element={<AdminOverviewPage />} path="/admin" />
            <Route element={<AdminUsersPage />} path="/admin/users" />
            <Route element={<AdminFeedbackPage />} path="/admin/feedback" />
          </Route>
        </Route>

        {/* 404 Fallback */}
        <Route element={<NotFoundPage />} path="*" />
      </Routes>
    </Suspense>
  )
}

export default AppRoutes
