import { ArrowLeftIcon, CompassIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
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
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page Not Found')
  const { isAuthenticated } = useAuth()
  const destination = isAuthenticated ? '/chat' : '/login'
  const actionLabel = isAuthenticated ? 'Back to Chat Workspace' : 'Go to Sign In'

  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-6">
      <Frame className="w-full max-w-md bg-card">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CompassIcon aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Page not found</EmptyTitle>
            <EmptyDescription>
              The page you requested does not exist or may have been moved.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link to={destination} />}>
              <ArrowLeftIcon aria-hidden="true" />
              {actionLabel}
            </Button>
          </EmptyContent>
        </Empty>
      </Frame>
    </div>
  )
}

export default NotFoundPage
