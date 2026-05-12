import { createServerClient } from '@/lib/supabase/server'
import { MetricCard } from '@/components/dashboard/metric-card'
import { NextAppointment } from '@/components/dashboard/next-appointment'
import { TopServices } from '@/components/dashboard/top-services'
import { startOfDay, endOfDay, startOfWeek, endOfWeek, subDays, subMonths } from 'date-fns'

export default async function DashboardPage() {
  const supabase = await createServerClient()
  const now = new Date()

  const weekStart = startOfWeek(now, { weekStartsOn: 1 }).toISOString()
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 }).toISOString()
  const todayStart = startOfDay(now).toISOString()
  const todayEnd = endOfDay(now).toISOString()
  const sevenDaysAgo = subDays(now, 7).toISOString()
  const oneMonthAgo = subMonths(now, 1).toISOString()

  const [
    todayResult,
    weekResult,
    activeConvsResult,
    unreadResult,
    revenueResult,
    topServicesResult,
    nextApptResult,
  ] = await Promise.all([
    supabase
      .from('appointments')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'confirmed')
      .gte('start_at', todayStart)
      .lte('start_at', todayEnd),

    supabase
      .from('appointments')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'confirmed')
      .gte('start_at', weekStart)
      .lte('start_at', weekEnd),

    supabase
      .from('conversations')
      .select('id', { count: 'exact', head: true })
      .gte('last_message_at', sevenDaysAgo),

    supabase
      .from('conversations')
      .select('unread_count'),

    supabase
      .from('appointments')
      .select('services(price)')
      .in('status', ['confirmed', 'completed'])
      .gte('start_at', weekStart)
      .lte('start_at', weekEnd),

    supabase
      .from('appointments')
      .select('services(name)')
      .eq('status', 'completed')
      .gte('start_at', oneMonthAgo),

    supabase
      .from('appointments')
      .select('start_at, leads(name), services(name)')
      .eq('status', 'confirmed')
      .gte('start_at', now.toISOString())
      .order('start_at', { ascending: true })
      .limit(1)
      .maybeSingle(),
  ])

  const todayCount = todayResult.count ?? 0
  const weekCount = weekResult.count ?? 0
  const activeConvsCount = activeConvsResult.count ?? 0
  const unreadTotal = (unreadResult.data ?? []).reduce((sum, c) => sum + (c.unread_count ?? 0), 0)

  const weekRevenue = (revenueResult.data ?? []).reduce((sum, appt) => {
    const svc = appt.services as { price: number } | null
    return sum + (svc?.price ?? 0)
  }, 0)

  const serviceCounts: Record<string, number> = {}
  for (const appt of topServicesResult.data ?? []) {
    const svc = appt.services as { name: string } | null
    if (svc?.name) {
      serviceCounts[svc.name] = (serviceCounts[svc.name] ?? 0) + 1
    }
  }
  const topServices = Object.entries(serviceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, count]) => ({ name, count }))

  const nextAppt = nextApptResult.data
  const nextLeadName = (nextAppt?.leads as { name: string } | null)?.name ?? ''
  const nextServiceName = (nextAppt?.services as { name: string } | null)?.name ?? ''

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Resumen del negocio</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Turnos de hoy"
          value={todayCount}
          description="Confirmados"
        />
        <MetricCard
          title="Turnos esta semana"
          value={weekCount}
          description="Lun – Sáb"
        />
        <MetricCard
          title="Conversaciones activas"
          value={activeConvsCount}
          description="Últimos 7 días"
        />
        <MetricCard
          title="Mensajes sin leer"
          value={unreadTotal}
          description="Total acumulado"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard
          title="Ingresos estimados (semana)"
          value={`$${weekRevenue.toLocaleString('es-UY')}`}
          description="Turnos confirmados y completados"
        />
        {nextAppt ? (
          <NextAppointment
            leadName={nextLeadName}
            serviceName={nextServiceName}
            startAt={nextAppt.start_at}
          />
        ) : (
          <MetricCard title="Próximo turno" value="Sin turnos" description="No hay turnos próximos" />
        )}
        <TopServices services={topServices} />
      </div>
    </div>
  )
}
