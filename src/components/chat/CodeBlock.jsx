import { useId } from 'react'
import { TerminalIcon } from 'lucide-react'
import { CopyButton } from '@/components/common/CopyButton'
import { Frame } from '@/components/ui/frame'

export function CodeBlock({ language = '', code = '' }) {
  const codeElementId = useId()
  const cleanCode = String(code).replace(/\n$/, '')
  const displayLanguage = language ? language.toLowerCase() : 'text'

  return (
    <Frame className="my-3 overflow-hidden p-0">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5 font-mono">
          <TerminalIcon aria-hidden="true" className="size-3.5 opacity-72" />
          <span>{displayLanguage}</span>
        </span>
        <CopyButton
          className="border bg-popover/90 text-foreground shadow-xs/5"
          copiedToast="Code copied"
          label={`Copy ${displayLanguage} code`}
          size="xs"
          targetId={codeElementId}
          text={cleanCode}
          variant="outline"
        >
          <span className="text-[11px]">Copy</span>
        </CopyButton>
      </div>

      <div className="rounded-xl border bg-code text-code-foreground">
        <pre
          className="overflow-x-auto p-3.5 pe-4 font-mono text-xs leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:-outline-offset-2"
          tabIndex={0}
        >
          <code id={codeElementId}>{cleanCode}</code>
        </pre>
      </div>
    </Frame>
  )
}

export default CodeBlock
