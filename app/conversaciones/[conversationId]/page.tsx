import { notFound } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { MessageBubble } from '@/components/conversaciones/message-bubble'
import { ChatScroll } from '@/components/conversaciones/chat-scroll'
import { PlatformIcon, getPlatformLabel } from '@/components/platform-icon'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export default async function ConversacionPage({
  params,
}: {
  params: Promise<{ conversationId: string }>
}) {
  const { conversationId } = await params
  const supabase = await createServerClient()

  const { data: conversation } = await supabase
    .from('conversations')
    .select('id, platform, leads(name, phone)')
    .eq('id', conversationId)
    .maybeSingle()

  if (!conversation) notFound()

  const { data: messages } = await supabase
    .from('messages')
    .select('id, sender, content, sent_at')
    .eq('conversation_id', conversationId)
    .order('sent_at', { ascending: true })

  const lead = conversation.leads as { name: string; phone: string | null } | null
  const platformLabel = getPlatformLabel(conversation.platform)

  return (
    <div className="flex flex-col h-screen">
      <header className="h-14 border-b flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/conversaciones" className={buttonVariants({ variant: 'ghost', size: 'icon' })}>
            ←
          </Link>
          <div className="flex items-center gap-2">
            <PlatformIcon platform={conversation.platform} size={16} />
            <div>
              <p className="font-medium text-sm leading-tight">{lead?.name ?? 'Desconocido'}</p>
              <p className="text-xs text-muted-foreground">{platformLabel}</p>
            </div>
          </div>
        </div>
      </header>

      <ChatScroll>
        {(messages ?? []).map((msg) => (
          <MessageBubble
            key={msg.id}
            sender={msg.sender}
            content={msg.content}
            sentAt={msg.sent_at}
          />
        ))}
      </ChatScroll>

      <div className="border-t p-3 shrink-0 bg-muted/50">
        <div className="rounded-lg border bg-background px-4 py-2.5 text-sm text-muted-foreground">
          Las respuestas las maneja el agente IA
        </div>
      </div>
    </div>
  )
}
