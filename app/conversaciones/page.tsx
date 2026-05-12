import { createServerClient } from '@/lib/supabase/server'
import { ConversationList } from '@/components/conversaciones/conversation-list'

export default async function ConversacionesPage() {
  const supabase = await createServerClient()

  const { data: conversations } = await supabase
    .from('conversations')
    .select(`
      id,
      platform,
      last_message_at,
      unread_count,
      leads(name)
    `)
    .order('last_message_at', { ascending: false })

  const convIds = (conversations ?? []).map((c) => c.id)

  const lastMessages: Record<string, string> = {}
  if (convIds.length > 0) {
    const { data: msgs } = await supabase
      .from('messages')
      .select('conversation_id, content, sent_at')
      .in('conversation_id', convIds)
      .order('sent_at', { ascending: false })

    const seen = new Set<string>()
    for (const msg of msgs ?? []) {
      if (!seen.has(msg.conversation_id)) {
        seen.add(msg.conversation_id)
        lastMessages[msg.conversation_id] = msg.content
      }
    }
  }

  const items = (conversations ?? []).map((c) => ({
    id: c.id,
    platform: c.platform,
    last_message_at: c.last_message_at,
    unread_count: c.unread_count,
    leads: c.leads as { name: string } | null,
    last_message: lastMessages[c.id]
      ? lastMessages[c.id].substring(0, 60) + (lastMessages[c.id].length > 60 ? '…' : '')
      : '',
  }))

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Conversaciones</h1>
        <p className="text-muted-foreground text-sm mt-1">{items.length} chats</p>
      </div>
      <ConversationList conversations={items} />
    </div>
  )
}
