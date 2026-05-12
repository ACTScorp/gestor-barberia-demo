'use client'

import { useTransition } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { PlatformIcon, getPlatformLabel } from '@/components/platform-icon'
import { togglePlatformConnection } from '@/lib/actions/connections'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface PlatformCardProps {
  platform: string
  isConnected: boolean
  displayName: string | null
  connectedAt: string | null
}

export function PlatformCard({ platform, isConnected, displayName, connectedAt }: PlatformCardProps) {
  const [isPending, startTransition] = useTransition()

  function handleToggle() {
    startTransition(async () => {
      await togglePlatformConnection(platform)
    })
  }

  const label = getPlatformLabel(platform)
  const connectedDate = connectedAt
    ? format(new Date(connectedAt), "d 'de' MMMM yyyy", { locale: es })
    : null

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted">
              <PlatformIcon platform={platform} size={28} />
            </div>
            <div>
              <p className="font-semibold text-sm">{label}</p>
              {displayName && (
                <p className="text-xs text-muted-foreground mt-0.5">{displayName}</p>
              )}
            </div>
          </div>
          <Switch
            checked={isConnected}
            onCheckedChange={handleToggle}
            disabled={isPending}
            aria-label={`Toggle ${label}`}
          />
        </div>
        <div className="mt-3 pt-3 border-t">
          <p className="text-xs text-muted-foreground">
            {isConnected
              ? connectedDate
                ? `Conectado desde el ${connectedDate}`
                : 'Conectado'
              : 'No conectado'}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
