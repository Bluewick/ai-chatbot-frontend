import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export function SidebarConversationSkeleton({ count = 6, className }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading conversations"
      className={cn('flex flex-col gap-1.5 px-2 py-1', className)}
    >
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className="flex flex-col gap-1.5 rounded-lg px-2.5 py-2"
        >
          <Skeleton
            className={cn('h-3.5', idx % 2 === 0 ? 'w-3/4' : 'w-3/5')}
          />
          <Skeleton className="h-2.5 w-2/5 opacity-64" />
        </div>
      ))}
    </div>
  )
}

export function ChatSkeleton({ className }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading conversation messages"
      className={cn(
        'mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6',
        className,
      )}
    >
      <div className="ms-auto flex w-full max-w-md flex-col items-end gap-2">
        <Skeleton className="h-10 w-64 rounded-2xl rounded-ee-sm" />
      </div>

      <div className="flex items-start gap-3">
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2.5 pt-1">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>

      <div className="ms-auto flex w-full max-w-md flex-col items-end gap-2">
        <Skeleton className="h-10 w-52 rounded-2xl rounded-ee-sm" />
      </div>

      <div className="flex items-start gap-3">
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2.5 pt-1">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  )
}

export function WorkspaceBootSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Initializing workspace"
      className="flex min-h-svh w-full bg-background"
    >
      <aside className="hidden w-68 shrink-0 flex-col gap-4 border-e bg-sidebar p-4 md:flex">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="size-8 rounded-lg" />
        </div>
        <Skeleton className="h-8 w-full rounded-lg" />
        <SidebarConversationSkeleton count={7} className="px-0" />
      </aside>
      <main className="flex flex-1 flex-col justify-between p-4 sm:p-6">
        <div className="flex items-center justify-between border-b pb-3">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-7 w-24 rounded-md" />
        </div>
        <ChatSkeleton />
        <div className="mx-auto w-full max-w-3xl pb-2">
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </main>
    </div>
  )
}

export default ChatSkeleton
