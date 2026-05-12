import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface TopService {
  name: string
  count: number
}

export function TopServices({ services }: { services: TopService[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">Top servicios (último mes)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {services.length === 0 && (
          <p className="text-sm text-muted-foreground">Sin datos</p>
        )}
        {services.map((s, i) => (
          <div key={s.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span className="text-muted-foreground">{i + 1}.</span>
              <span>{s.name}</span>
            </span>
            <span className="font-medium">{s.count} turnos</span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
