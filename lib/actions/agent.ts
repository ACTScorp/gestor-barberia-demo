'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createServerClient } from '@/lib/supabase/server'

const agentConfigSchema = z.object({
  agent_name: z.string().min(1, 'El nombre es requerido').max(50),
  personality: z.enum(['formal', 'casual', 'amigable', 'profesional']),
  tone: z.enum(['entusiasta', 'calmo', 'divertido', 'serio', 'cercano']),
  greeting: z.string().min(1, 'El saludo es requerido').max(200),
})

const DEFAULT_SYSTEM_PROMPT = `Sos el asistente virtual de Barbería Capital, una barbería ubicada en Montevideo, Uruguay. Tu rol es atender consultas de clientes potenciales y existentes, ayudarlos a agendar turnos, brindar información sobre servicios y precios, y resolver dudas frecuentes.

SERVICIOS Y PRECIOS:
- Corte clásico: $600 (30 min)
- Corte degradado/fade: $800 (45 min)
- Arreglo de barba: $400 (20 min)
- Combo corte + barba: $1100 (60 min)
- Arreglo de cejas: $200 (15 min)
- Tinte de cabello o barba: $1500 (60 min)

HORARIOS: Lunes a Sábado, 9:00 a 20:00 hs.
DIRECCIÓN: Av. 18 de Julio 1234, Montevideo.
TELÉFONO: +598 99 123 456

INSTRUCCIONES:
- Hablá en español rioplatense, con tuteo y tono amigable pero profesional.
- Para agendar, pedí: nombre, servicio deseado, día y hora preferida.
- Respondé en mensajes cortos (máximo 3-4 oraciones por respuesta).
- Siempre terminá con una pregunta o llamada a la acción para mantener la conversación activa.`

export async function updateAgentConfig(formData: FormData) {
  const raw = {
    agent_name: formData.get('agent_name'),
    personality: formData.get('personality'),
    tone: formData.get('tone'),
    greeting: formData.get('greeting'),
  }

  const parsed = agentConfigSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await createServerClient()
  const { data: existing } = await supabase.from('ai_agent_config').select('id').limit(1).maybeSingle()
  if (!existing) return { error: 'Configuración no encontrada' }

  const { error } = await supabase
    .from('ai_agent_config')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('id', existing.id)

  if (error) return { error: error.message }

  revalidatePath('/agente')
  return { success: true }
}

export async function updateSystemPrompt(formData: FormData) {
  const prompt = formData.get('system_prompt')
  const parsed = z.string().min(10, 'El prompt es muy corto').safeParse(prompt)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const supabase = await createServerClient()
  const { data: existing } = await supabase.from('ai_agent_config').select('id').limit(1).maybeSingle()
  if (!existing) return { error: 'Configuración no encontrada' }

  const { error } = await supabase
    .from('ai_agent_config')
    .update({ system_prompt: parsed.data, updated_at: new Date().toISOString() })
    .eq('id', existing.id)

  if (error) return { error: error.message }

  revalidatePath('/agente/prompt')
  return { success: true }
}

export async function resetSystemPrompt() {
  const supabase = await createServerClient()
  const { data: existing } = await supabase.from('ai_agent_config').select('id').limit(1).maybeSingle()
  if (!existing) return { error: 'Configuración no encontrada' }

  const { error } = await supabase
    .from('ai_agent_config')
    .update({ system_prompt: DEFAULT_SYSTEM_PROMPT, updated_at: new Date().toISOString() })
    .eq('id', existing.id)

  if (error) return { error: error.message }

  revalidatePath('/agente/prompt')
  return { success: true }
}
