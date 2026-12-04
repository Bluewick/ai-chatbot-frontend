import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { CodeBlock } from '@/components/chat/CodeBlock'
import { Frame } from '@/components/ui/frame'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

const markdownComponents = {
  p({ children }) {
    return <p className="mb-3 leading-7 last:mb-0">{children}</p>
  },
  h1({ children }) {
    return (
      <h1 className="mt-5 mb-2.5 font-heading text-lg font-semibold tracking-tight text-foreground first:mt-0">
        {children}
      </h1>
    )
  },
  h2({ children }) {
    return (
      <h2 className="mt-4 mb-2 font-heading text-base font-semibold tracking-tight text-foreground first:mt-0">
        {children}
      </h2>
    )
  },
  h3({ children }) {
    return (
      <h3 className="mt-3.5 mb-1.5 font-heading text-sm font-semibold text-foreground first:mt-0">
        {children}
      </h3>
    )
  },
  ul({ children }) {
    return (
      <ul className="mb-3 flex list-disc flex-col gap-1 ps-5 leading-7 last:mb-0">
        {children}
      </ul>
    )
  },
  ol({ children }) {
    return (
      <ol className="mb-3 flex list-decimal flex-col gap-1 ps-5 leading-7 last:mb-0">
        {children}
      </ol>
    )
  },
  li({ children }) {
    return <li className="ps-0.5">{children}</li>
  },
  blockquote({ children }) {
    return (
      <blockquote className="my-3 border-s-2 border-ring/50 bg-muted/40 py-1.5 ps-3.5 pe-2 text-muted-foreground italic">
        {children}
      </blockquote>
    )
  },
  hr() {
    return <Separator className="my-4" />
  },
  a({ href, children }) {
    return (
      <a
        className="font-medium text-info-foreground underline underline-offset-4 hover:opacity-80"
        href={href}
        rel="noopener noreferrer"
        target="_blank"
      >
        {children}
      </a>
    )
  },
  pre({ children }) {
    return <>{children}</>
  },
  code({ className, children, ...props }) {
    const rawText = String(children ?? '')
    const languageMatch = /language-([\w-]+)/.exec(className || '')
    const isBlockCode = Boolean(languageMatch) || rawText.includes('\n')

    if (isBlockCode) {
      return (
        <CodeBlock
          code={rawText}
          language={languageMatch ? languageMatch[1] : ''}
        />
      )
    }

    return (
      <code
        className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
        {...props}
      >
        {children}
      </code>
    )
  },
  table({ children }) {
    return (
      <Frame className="my-3 overflow-x-auto p-1">
        <Table variant="card">{children}</Table>
      </Frame>
    )
  },
  thead({ children }) {
    return <TableHeader>{children}</TableHeader>
  },
  tbody({ children }) {
    return <TableBody>{children}</TableBody>
  },
  tr({ children }) {
    return <TableRow>{children}</TableRow>
  },
  th({ children }) {
    return <TableHead>{children}</TableHead>
  },
  td({ children }) {
    return <TableCell>{children}</TableCell>
  },
}

export function MarkdownRenderer({
  content = '',
  isStreaming = false,
  className,
}) {
  return (
    <div
      className={cn(
        'min-w-0 text-[15px] wrap-break-word text-foreground',
        className,
      )}
    >
      <ReactMarkdown
        components={markdownComponents}
        remarkPlugins={[remarkGfm]}
      >
        {content}
      </ReactMarkdown>
      {isStreaming && (
        <span
          aria-hidden="true"
          className="animate-caret-blink ms-0.5 inline-block h-4 w-1.5 translate-y-0.5 rounded-xs bg-foreground"
        />
      )}
    </div>
  )
}

export default MarkdownRenderer
