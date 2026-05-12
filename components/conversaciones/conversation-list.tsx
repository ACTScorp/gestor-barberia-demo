'use client'

import { useState } from 'react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { PlatformIcon } from '@/components/platform-icon'
import { cn } from '@/lib/utils'

type ConversationItem = {
  id: string
  platform: string
  last_message_at: string | null
  unread_count: number
  leads: { name: string } | null
  last_message: string
}

const PLATFORMS = ['instagram', 'whatsapp', 'messenger', 'tiktok'] as const

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

export function ConversationList({ conversations }: { conversations: ConversationItem[] }) {
  const [filter, setFilter] = useState<string | null>(null)

  const filtered = filter ? conversations.filter((c) => c.platform === filter) : conversations

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter(null)}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors',
            filter === null
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-background hover:bg-muted border-border'
          )}
        >
          Todas
        </button>
        {PLATFORMS.map((p) => (
          <button
            key={p}
            onClick={() => setFilter(filter === p ? null : p)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors',
              filter === p
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background hover:bg-muted border-border'
            )}
          >
            <PlatformIcon platform={p} size={12} />
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-1">
        {filtered.length === 0 && (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No hay conversaciones en esta plataforma
          </p>
        )}
        {filtered.map((conv) => {
          const name = conv.leads?.name ?? 'Desconocido'
          return (
            <Link
              key={conv.id}
              href={`/conversaciones/${conv.id}`}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarFallback className="text-xs">{getInitials(name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm truncate">{name}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <PlatformIcon platform={conv.platform} size={12} />
                    {conv.last_message_at && (
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(conv.last_message_at), {
                          addSuffix: true,
                          locale: es,
                        })}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p className="text-xs text-muted-foreground truncate">{conv.last_message}</p>
                  {conv.unread_count > 0 && (
                    <Badge className="h-5 min-w-5 shrink-0 px-1 text-xs">{conv.unread_count}</Badge>
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
