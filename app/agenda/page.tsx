import { createServerClient } from '@/lib/supabase/server'
import { WeeklyView } from '@/components/agenda/weekly-view'
import { subWeeks, addWeeks } from 'date-fns'

export default async function AgendaPage() {
  const supabase = await createServerClient()
  const now = new Date()

  const { data: appointments } = await supabase
    .from('appointments')
    .select('id, start_at, end_at, status, leads(name), services(name, duration_minutes)')
    .gte('start_at', subWeeks(now, 4).toISOString())
    .lte('start_at', addWeeks(now, 4).toISOString())
    .order('start_at', { ascending: true })

  const cards = (appointments ?? []).map((a) => ({
    id: a.id,
    start_at: a.start_at,
    end_at: a.end_at,
    status: a.status,
    leadName: (a.leads as { name: string } | null)?.name ?? '—',
    serviceName: (a.services as { name: string; duration_minutes: number } | null)?.name ?? '—',
    serviceDuration: (a.services as { name: string; duration_minutes: number } | null)?.duration_minutes ?? 0,
  }))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Agenda</h1>
        <p className="text-muted-foreground text-sm mt-1">Vista semanal de turnos</p>
      </div>
      <WeeklyView appointments={cards} />
    </div>
  )
}
