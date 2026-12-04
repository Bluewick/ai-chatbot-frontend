import { Component } from 'react'
import { AlertTriangleIcon, RotateCcwIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from '@/components/ui/card'
import { Frame } from '@/components/ui/frame'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    if (typeof this.props.onReset === 'function') {
      this.props.onReset()
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <div className="flex min-h-svh items-center justify-center bg-background p-6 text-foreground">
        <Frame className="w-full max-w-md">
          <Card>
            <CardHeader>
              <CardTitle>Something interrupted the view</CardTitle>
              <CardDescription>
                An unexpected client error occurred while rendering this screen.
              </CardDescription>
            </CardHeader>
            <CardPanel>
              <Alert variant="error">
                <AlertTriangleIcon aria-hidden="true" />
                <AlertTitle>Render Error</AlertTitle>
                <AlertDescription>
                  {this.state.error?.message || 'Unexpected application error.'}
                </AlertDescription>
              </Alert>
            </CardPanel>
            <CardFooter className="justify-end gap-2">
              <Button onClick={this.handleReset} variant="outline">
                <RotateCcwIcon aria-hidden="true" />
                Try Again
              </Button>
            </CardFooter>
          </Card>
        </Frame>
      </div>
    )
  }
}

export default ErrorBoundary
