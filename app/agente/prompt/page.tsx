import { createServerClient } from '@/lib/supabase/server'
import { PromptEditor } from '@/components/agente/prompt-editor'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export default async function PromptPage() {
  const supabase = await createServerClient()
  const { data: config } = await supabase
    .from('ai_agent_config')
    .select('system_prompt, updated_at')
    .limit(1)
    .maybeSingle()

  if (!config) {
    return <div className="p-6 text-muted-foreground">Configuración no encontrada</div>
  }

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Editor de Prompt</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Editá el prompt base del agente IA
          </p>
        </div>
        <Link href="/agente" className={buttonVariants({ variant: 'outline' })}>
          ← Volver
        </Link>
      </div>
      <PromptEditor
        initialPrompt={config.system_prompt ?? ''}
        updatedAt={config.updated_at}
      />
    </div>
  )
}
