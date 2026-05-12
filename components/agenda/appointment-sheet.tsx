'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { PlatformIcon } from '@/components/platform-icon'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

const STATUS_LABELS: Record<string, string> = {
  confirmed: 'Confirmado',
  pending: 'Pendiente',
  completed: 'Completado',
  cancelled: 'Cancelado',
  no_show: 'No asistió',
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  confirmed: 'default',
  pending: 'secondary',
  completed: 'secondary',
  cancelled: 'destructive',
  no_show: 'outline',
}

export type AppointmentDetail = {
  id: string
  start_at: string
  end_at: string
  status: string
  notes: string | null
  services: { name: string; duration_minutes: number; price: number } | null
  leads: {
    id: string
    name: string
    phone: string | null
    email: string | null
    source_platform: string | null
  } | null
  history: Array<{
    id: string
    start_at: string
    status: string
    services: { name: string } | null
  }>
  conversationId: string | null
}

interface AppointmentSheetProps {
  appointment: AppointmentDetail | null
  open: boolean
  onClose: () => void
}

export function AppointmentSheet({ appointment, open, onClose }: AppointmentSheetProps) {
  if (!appointment) return null
  const lead = appointment.leads
  const service = appointment.services
  const start = new Date(appointment.start_at)

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{lead?.name ?? 'Turno'}</SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-5">
          {/* Lead info */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Cliente</p>
            <div className="space-y-1 text-sm">
              {lead?.phone && <p>{lead.phone}</p>}
              {lead?.email && <p className="text-muted-foreground">{lead.email}</p>}
              {lead?.source_platform && (
                <div className="flex items-center gap-1.5">
                  <PlatformIcon platform={lead.source_platform} size={14} />
                  <span className="text-muted-foreground capitalize">{lead.source_platform}</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Appointment detail */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Turno</p>
            <div className="space-y-1 text-sm">
              <p className="font-medium">{service?.name}</p>
              <p className="text-muted-foreground">
                {format(start, "EEEE d 'de' MMMM 'a las' HH:mm", { locale: es })}
              </p>
              {service && (
                <p className="text-muted-foreground">
                  {service.duration_minutes} min · ${service.price.toLocaleString('es-UY')}
                </p>
              )}
              <Badge variant={STATUS_VARIANTS[appointment.status] ?? 'secondary'}>
                {STATUS_LABELS[appointment.status] ?? appointment.status}
              </Badge>
            </div>
            {appointment.notes && (
              <p className="text-xs text-muted-foreground italic">{appointment.notes}</p>
            )}
          </div>

          {appointment.conversationId && (
            <Link
              href={`/conversaciones/${appointment.conversationId}`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Ver conversación →
            </Link>
          )}

          <Separator />

          {/* History */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Historial del cliente
            </p>
            {appointment.history.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin turnos anteriores</p>
            ) : (
              <div className="space-y-2">
                {appointment.history.map((h) => (
                  <div key={h.id} className="flex items-center justify-between text-sm">
                    <div>
                      <span className="font-medium">{h.services?.name ?? '—'}</span>
                      <span className="text-muted-foreground ml-2">
                        {format(new Date(h.start_at), "d MMM yyyy", { locale: es })}
                      </span>
                    </div>
                    <Badge variant={STATUS_VARIANTS[h.status] ?? 'secondary'} className="text-xs">
                      {STATUS_LABELS[h.status] ?? h.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
