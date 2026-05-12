import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface NextAppointmentProps {
  leadName: string
  serviceName: string
  startAt: string
}

export function NextAppointment({ leadName, serviceName, startAt }: NextAppointmentProps) {
  const date = new Date(startAt)
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">Próximo turno</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{format(date, 'HH:mm', { locale: es })}</div>
        <p className="text-sm font-medium mt-1">{leadName}</p>
        <p className="text-xs text-muted-foreground">{serviceName}</p>
        <p className="text-xs text-muted-foreground">
          {format(date, "EEEE d 'de' MMMM", { locale: es })}
        </p>
      </CardContent>
    </Card>
  )
}
