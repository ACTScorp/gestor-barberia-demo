import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface MessageBubbleProps {
  sender: string
  content: string
  sentAt: string
}

export function MessageBubble({ sender, content, sentAt }: MessageBubbleProps) {
  const isAgent = sender === 'agent'
  return (
    <div className={cn('flex', isAgent ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[75%] rounded-2xl px-4 py-2.5 text-sm',
          isAgent
            ? 'bg-primary text-primary-foreground rounded-br-sm'
            : 'bg-muted text-foreground rounded-bl-sm'
        )}
      >
        <p className="leading-relaxed">{content}</p>
        <p
          className={cn(
            'text-[10px] mt-1',
            isAgent ? 'text-primary-foreground/70 text-right' : 'text-muted-foreground'
          )}
        >
          {format(new Date(sentAt), 'HH:mm', { locale: es })}
        </p>
      </div>
    </div>
  )
}
