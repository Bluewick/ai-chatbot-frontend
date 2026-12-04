import {
  BotIcon,
  BriefcaseIcon,
  Code2Icon,
  CompassIcon,
  GlobeIcon,
  GraduationCapIcon,
  HeartPulseIcon,
  PenToolIcon,
  SparklesIcon,
  WalletIcon,
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

const SIZE_CLASSES = {
  sm: {
    box: 'size-8 rounded-xl',
    icon: 'size-4',
  },
  md: {
    box: 'size-10 rounded-xl',
    icon: 'size-4.5',
  },
  lg: {
    box: 'size-11 rounded-2xl',
    icon: 'size-5',
  },
}

export function BotIconGlyph({ icon = 'bot', className = 'size-4' }) {
  switch (icon) {
    case 'wallet':
      return <WalletIcon aria-hidden="true" className={className} />
    case 'briefcase':
      return <BriefcaseIcon aria-hidden="true" className={className} />
    case 'code':
      return <Code2Icon aria-hidden="true" className={className} />
    case 'graduation':
      return <GraduationCapIcon aria-hidden="true" className={className} />
    case 'pen':
      return <PenToolIcon aria-hidden="true" className={className} />
    case 'compass':
      return <CompassIcon aria-hidden="true" className={className} />
    case 'sparkles':
      return <SparklesIcon aria-hidden="true" className={className} />
    case 'heart':
      return <HeartPulseIcon aria-hidden="true" className={className} />
    case 'globe':
      return <GlobeIcon aria-hidden="true" className={className} />
    default:
      return <BotIcon aria-hidden="true" className={className} />
  }
}

export function BotAvatar({
  name = 'Assistant',
  icon = 'bot',
  avatarUrl = '',
  size = 'md',
  className,
}) {
  const sizing = SIZE_CLASSES[size] || SIZE_CLASSES.md
  const trimmedUrl = typeof avatarUrl === 'string' ? avatarUrl.trim() : ''

  if (trimmedUrl) {
    return (
      <Avatar
        className={cn(
          'shrink-0 border bg-card shadow-xs/5',
          sizing.box,
          className,
        )}
      >
        <AvatarImage
          alt={`${name} profile avatar`}
          className="object-cover"
          src={trimmedUrl}
        />
        <AvatarFallback className={cn('bg-muted text-foreground', sizing.box)}>
          <BotIconGlyph className={sizing.icon} icon={icon} />
        </AvatarFallback>
      </Avatar>
    )
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center border bg-background text-foreground shadow-xs/5',
        sizing.box,
        className,
      )}
    >
      <BotIconGlyph className={sizing.icon} icon={icon} />
    </div>
  )
}

export default BotAvatar
