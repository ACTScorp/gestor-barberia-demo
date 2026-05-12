import { createServerClient } from '@/lib/supabase/server'
import { PlatformCard } from '@/components/configuracion/platform-card'

const PLATFORM_ORDER = ['instagram', 'whatsapp', 'messenger', 'tiktok', 'google_calendar']

export default async function ConfiguracionPage() {
  const supabase = await createServerClient()

  const { data: connections } = await supabase
    .from('social_connections')
    .select('platform, is_connected, display_name, connected_at')

  const sorted = PLATFORM_ORDER.map((p) =>
    (connections ?? []).find((c) => c.platform === p)
  ).filter(Boolean) as typeof connections

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Configuración</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Gestioná las conexiones con plataformas externas
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(sorted ?? []).map((conn) => (
          <PlatformCard
            key={conn.platform}
            platform={conn.platform}
            isConnected={conn.is_connected}
            displayName={conn.display_name}
            connectedAt={conn.connected_at}
          />
        ))}
      </div>
    </div>
  )
}
