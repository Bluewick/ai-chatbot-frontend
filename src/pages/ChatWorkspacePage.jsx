import { useState } from 'react'
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  MessageSquareWarningIcon,
  XIcon,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FeedbackDialog } from '@/components/chat/FeedbackDialog'
import { MessageFeedbackBar } from '@/components/chat/MessageFeedbackBar'
import { MessageList } from '@/components/chat/MessageList'
import { PromptComposer } from '@/components/chat/PromptComposer'
import { WelcomePromptGrid } from '@/components/chat/WelcomePromptGrid'
import { ChatSkeleton } from '@/components/feedback/ChatSkeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { useBots } from '@/hooks/useBots'
import { useChatStream } from '@/hooks/useChatStream'
import { useConversations } from '@/hooks/useConversations'
import { useSocket } from '@/hooks/useSocket'
import { useTheme } from '@/hooks/useTheme'
import { useToast } from '@/hooks/useToast'
import { SUPPORTED_GEMINI_MODELS } from '@/services/conversation.service'
import { getErrorMessage } from '@/utils/error.util'

export function ChatWorkspacePage() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const { activeBot } = useBots()
  const { chatbotName, preferences } = useTheme()
  const { isConnected } = useSocket()
  const { selectedModel, setSelectedModel } = useConversations()

  const {
    conversation,
    messages,
    hasOlderMessages,
    isLoadingHistory,
    isLoadingOlder,
    loadError,
    streamError,
    clearStreamError,
    isSubmitting,
    isAiTyping,
    isStreaming,
    isStopping,
    isGenerating,
    cooldownSeconds,
    isCoolingDown,
    streamingContent,
    sendPrompt,
    stopGeneration,
    loadOlderMessages,
    updateMessageFeedback,
  } = useChatStream(conversationId)

  const [feedbackDialogState, setFeedbackDialogState] = useState(null)

  const activeModel = conversation?.model || selectedModel

  const handleModelChange = (nextModel) => {
    if (!nextModel) return
    setSelectedModel(nextModel)

    if (conversationId && conversation?.model && nextModel !== conversation.model) {
      const modelLabel =
        SUPPORTED_GEMINI_MODELS.find((m) => m.value === nextModel)?.label ||
        nextModel
      navigate('/chat')
      toast.info(
        `Switched to ${modelLabel}`,
        'Started a fresh chat for the selected model.',
      )
    }
  }

  if (conversationId && loadError) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <Frame className="w-full max-w-md bg-card">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquareWarningIcon aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Conversation unavailable</EmptyTitle>
              <EmptyDescription>
                {getErrorMessage(
                  loadError,
                  'This conversation could not be found or you do not have access.',
                )}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button render={<Link to="/chat" />} variant="outline">
                <ArrowLeftIcon aria-hidden="true" />
                Back to New Chat
              </Button>
            </EmptyContent>
          </Empty>
        </Frame>
      </div>
    )
  }

  const showEmptyStarter =
    !isLoadingHistory &&
    messages.length === 0 &&
    !isAiTyping &&
    !isStreaming

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {isLoadingHistory ? (
        <div className="min-h-0 flex-1 overflow-y-auto pt-10 sm:pt-6">
          <ChatSkeleton />
        </div>
      ) : showEmptyStarter ? (
        <WelcomePromptGrid
          activeBot={activeBot}
          chatbotName={chatbotName}
          disabled={isGenerating}
          onSelectPrompt={sendPrompt}
          systemPersona={preferences.system_persona}
          userName={user?.full_name}
        />
      ) : (
        <MessageList
          chatbotName={chatbotName}
          conversationId={conversationId}
          hasOlderMessages={hasOlderMessages}
          isAiTyping={isAiTyping}
          isLoadingOlder={isLoadingOlder}
          isStreaming={isStreaming}
          messages={messages}
          onLoadOlder={loadOlderMessages}
          renderFeedbackActions={(msg) => (
            <MessageFeedbackBar
              message={msg}
              onFeedbackUpdated={updateMessageFeedback}
              onOpenDialog={(targetMsg, initialRating) =>
                setFeedbackDialogState({
                  message: targetMsg,
                  initialRating,
                })
              }
            />
          )}
          streamingContent={streamingContent}
        />
      )}

      {streamError && (
        <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-2 sm:px-6">
          <Alert
            variant={
              streamError.code === 'RATE_LIMITED' ? 'warning' : 'error'
            }
          >
            <AlertCircleIcon aria-hidden="true" />
            <div className="flex flex-1 items-start justify-between gap-2">
              <div>
                <AlertTitle>
                  {streamError.code === 'RATE_LIMITED'
                    ? 'Rate limit reached'
                    : 'Generation error'}
                </AlertTitle>
                <AlertDescription>
                  {streamError.message}
                  {isCoolingDown ? ` Retry in ${cooldownSeconds}s.` : ''}
                </AlertDescription>
              </div>
              <Button
                aria-label="Dismiss error"
                onClick={clearStreamError}
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <XIcon aria-hidden="true" />
              </Button>
            </div>
          </Alert>
        </div>
      )}

      <PromptComposer
        activeModel={activeModel}
        canStop={isConnected}
        chatbotName={chatbotName}
        cooldownSeconds={cooldownSeconds}
        disabled={isLoadingHistory}
        isAiTyping={isAiTyping}
        isStopping={isStopping}
        isStreaming={isStreaming}
        isSubmitting={isSubmitting}
        onModelChange={handleModelChange}
        onSend={sendPrompt}
        onStop={stopGeneration}
      />

      <FeedbackDialog
        key={
          feedbackDialogState?.message?.id
            ? `${feedbackDialogState.message.id}-${feedbackDialogState.initialRating ?? 'default'}`
            : 'feedback-dialog'
        }
        initialRating={feedbackDialogState?.initialRating}
        message={feedbackDialogState?.message || null}
        onFeedbackSaved={updateMessageFeedback}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setFeedbackDialogState(null)
        }}
        open={Boolean(feedbackDialogState?.message)}
      />
    </div>
  )
}

export default ChatWorkspacePage
