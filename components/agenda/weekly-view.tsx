'use client'

import { useState } from 'react'
import { format, startOfWeek, addWeeks, addDays, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AppointmentSheet, type AppointmentDetail } from './appointment-sheet'
import { createClient } from '@/lib/supabase/client'

type AppointmentCard = {
  id: string
  start_at: string
  end_at: string
  status: string
  leadName: string
  serviceName: string
  serviceDuration: number
}

interface WeeklyViewProps {
  appointments: AppointmentCard[]
}

const DAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export function WeeklyView({ appointments }: WeeklyViewProps) {
  const [weekOffset, setWeekOffset] = useState(0)
  const [selected, setSelected] = useState<AppointmentDetail | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const weekStart = startOfWeek(addWeeks(new Date(), weekOffset), { weekStartsOn: 1 })
  const days = Array.from({ length: 6 }, (_, i) => addDays(weekStart, i))

  async function handleAppointmentClick(id: string) {
    setLoading(true)
    setSheetOpen(true)
    const supabase = createClient()

    const { data: appt } = await supabase
      .from('appointments')
      .select('id, start_at, end_at, status, notes, services(name, duration_minutes, price), leads(id, name, phone, email, source_platform)')
      .eq('id', id)
      .maybeSingle()

    if (!appt) { setLoading(false); return }

    const lead = appt.leads as { id: string; name: string; phone: string | null; email: string | null; source_platform: string | null } | null

    const [historyResult, convResult] = await Promise.all([
      supabase
        .from('appointments')
        .select('id, start_at, status, services(name)')
        .eq('lead_id', lead?.id ?? '')
        .neq('id', appt.id)
        .order('start_at', { ascending: false })
        .limit(10),
      lead?.id
        ? supabase
            .from('conversations')
            .select('id')
            .eq('lead_id', lead.id)
            .limit(1)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ])

    const history = (historyResult.data ?? []).map((h) => ({
      id: h.id,
      start_at: h.start_at,
      status: h.status,
      services: h.services as { name: string } | null,
    }))

    setSelected({
      ...appt,
      services: appt.services as AppointmentDetail['services'],
      leads: lead,
      history,
      conversationId: convResult.data?.id ?? null,
    })
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="icon" onClick={() => setWeekOffset((o) => o - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium">
          {format(weekStart, "d 'de' MMMM", { locale: es })} –{' '}
          {format(addDays(weekStart, 5), "d 'de' MMMM yyyy", { locale: es })}
        </span>
        <Button variant="outline" size="icon" onClick={() => setWeekOffset((o) => o + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-6 gap-2">
        {days.map((day, i) => {
          const dayAppts = appointments.filter((a) => isSameDay(new Date(a.start_at), day))
          const isToday = isSameDay(day, new Date())
          return (
            <div key={day.toISOString()} className="space-y-2">
              <div className={`text-center p-2 rounded-md ${isToday ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                <p className="text-xs font-medium">{DAYS_ES[i]}</p>
                <p className="text-lg font-bold leading-tight">{format(day, 'd')}</p>
              </div>
              <div className="space-y-1">
                {dayAppts.map((appt) => (
                  <button
                    key={appt.id}
                    onClick={() => handleAppointmentClick(appt.id)}
                    className="w-full text-left rounded-md border bg-card p-2 hover:bg-muted transition-colors"
                  >
                    <p className="text-xs font-semibold leading-tight">
                      {format(new Date(appt.start_at), 'HH:mm')}
                    </p>
                    <p className="text-xs truncate text-muted-foreground">{appt.leadName}</p>
                    <p className="text-[10px] truncate text-muted-foreground">{appt.serviceName}</p>
                  </button>
                ))}
                {dayAppts.length === 0 && (
                  <div className="h-8 rounded-md border border-dashed" />
                )}
              </div>
            </div>
          )
        })}
      </div>

      {loading && (
        <p className="text-xs text-muted-foreground text-center">Cargando...</p>
      )}

      <AppointmentSheet
        appointment={selected}
        open={sheetOpen}
        onClose={() => { setSheetOpen(false); setSelected(null) }}
      />
    </div>
  )
}
