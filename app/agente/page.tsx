import { createServerClient } from '@/lib/supabase/server'
import { AgentWizard } from '@/components/agente/agent-wizard'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export default async function AgentePage() {
  const supabase = await createServerClient()
  const { data: config } = await supabase
    .from('ai_agent_config')
    .select('*')
    .limit(1)
    .maybeSingle()

  if (!config) {
    return <div className="p-6 text-muted-foreground">Configuración no encontrada</div>
  }

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Agente IA</h1>
          <p className="text-muted-foreground text-sm mt-1">Personalizá la identidad del asistente</p>
        </div>
        <Link href="/agente/prompt" className={buttonVariants({ variant: 'outline' })}>
          Editar prompt
        </Link>
      </div>
      <AgentWizard config={config} />
    </div>
  )
}
