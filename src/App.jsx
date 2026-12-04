import { BrowserRouter } from 'react-router-dom'
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary'
import { AnchoredToastProvider, ToastProvider } from '@/components/ui/toast'
import { AuthProvider } from '@/context/AuthContext'
import { BotsProvider } from '@/context/BotsContext'
import { ConversationsProvider } from '@/context/ConversationsContext'
import { SocketProvider } from '@/context/SocketContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { AppRoutes } from '@/routes/AppRoutes'

export function App() {
  return (
    <div className="isolate min-h-svh bg-background text-foreground">
      <ToastProvider position="bottom-right">
        <AnchoredToastProvider>
          <ErrorBoundary>
            <BrowserRouter>
              <AuthProvider>
                <ThemeProvider>
                  <ConversationsProvider>
                    <BotsProvider>
                      <SocketProvider>
                        <AppRoutes />
                      </SocketProvider>
                    </BotsProvider>
                  </ConversationsProvider>
                </ThemeProvider>
              </AuthProvider>
            </BrowserRouter>
          </ErrorBoundary>
        </AnchoredToastProvider>
      </ToastProvider>
    </div>
  )
}

export default App
