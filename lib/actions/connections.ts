'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createServerClient } from '@/lib/supabase/server'

export async function togglePlatformConnection(platform: string) {
  const parsed = z.string().min(1).safeParse(platform)
  if (!parsed.success) return { error: 'Plataforma inválida' }

  const supabase = await createServerClient()

  const { data: current } = await supabase
    .from('social_connections')
    .select('id, is_connected')
    .eq('platform', parsed.data)
    .maybeSingle()

  if (!current) return { error: 'Conexión no encontrada' }

  const { error } = await supabase
    .from('social_connections')
    .update({ is_connected: !current.is_connected })
    .eq('id', current.id)

  if (error) return { error: error.message }

  revalidatePath('/configuracion')
  return { success: true }
}
