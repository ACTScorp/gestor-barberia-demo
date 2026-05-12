'use client'

import { useState, useTransition } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { updateAgentConfig } from '@/lib/actions/agent'
import type { Tables } from '@/types/database'

type AgentConfig = Tables<'ai_agent_config'>

const STEPS = ['nombre', 'personalidad', 'tono', 'saludo', 'resumen'] as const
type Step = (typeof STEPS)[number]

const STEP_LABELS: Record<Step, string> = {
  nombre: '1. Nombre',
  personalidad: '2. Personalidad',
  tono: '3. Tono',
  saludo: '4. Saludo',
  resumen: '5. Guardar',
}

export function AgentWizard({ config }: { config: AgentConfig }) {
  const [step, setStep] = useState<Step>('nombre')
  const [agentName, setAgentName] = useState(config.agent_name)
  const [personality, setPersonality] = useState(config.personality)
  const [tone, setTone] = useState(config.tone)
  const [greeting, setGreeting] = useState(config.greeting)
  const [message, setMessage] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSave() {
    const fd = new FormData()
    fd.append('agent_name', agentName)
    fd.append('personality', personality)
    fd.append('tone', tone)
    fd.append('greeting', greeting)

    startTransition(async () => {
      const result = await updateAgentConfig(fd)
      setMessage(result.error ? `Error: ${result.error}` : '¡Configuración guardada!')
    })
  }

  return (
    <Tabs value={step} onValueChange={(v) => setStep(v as Step)} className="w-full">
      <TabsList className="grid grid-cols-5 w-full">
        {STEPS.map((s) => (
          <TabsTrigger key={s} value={s} className="text-xs">
            {STEP_LABELS[s]}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="nombre" className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="agent-name">Nombre del agente</Label>
          <Input
            id="agent-name"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            placeholder="Ej: Nico, Barber Bot, Asistente..."
            maxLength={50}
          />
          <p className="text-xs text-muted-foreground">
            Este nombre se mostrará en las respuestas automáticas.
          </p>
        </div>
        <Button onClick={() => setStep('personalidad')}>Siguiente</Button>
      </TabsContent>

      <TabsContent value="personalidad" className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label>Personalidad</Label>
          <Select
            value={personality}
            onValueChange={(v) => { if (v !== null) setPersonality(v) }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="formal">Formal</SelectItem>
              <SelectItem value="casual">Casual</SelectItem>
              <SelectItem value="amigable">Amigable</SelectItem>
              <SelectItem value="profesional">Profesional</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setStep('nombre')}>Atrás</Button>
          <Button onClick={() => setStep('tono')}>Siguiente</Button>
        </div>
      </TabsContent>

      <TabsContent value="tono" className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label>Tono de comunicación</Label>
          <Select
            value={tone}
            onValueChange={(v) => { if (v !== null) setTone(v) }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="entusiasta">Entusiasta</SelectItem>
              <SelectItem value="calmo">Calmo</SelectItem>
              <SelectItem value="divertido">Divertido</SelectItem>
              <SelectItem value="serio">Serio</SelectItem>
              <SelectItem value="cercano">Cercano</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setStep('personalidad')}>Atrás</Button>
          <Button onClick={() => setStep('saludo')}>Siguiente</Button>
        </div>
      </TabsContent>

      <TabsContent value="saludo" className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="greeting">Mensaje de saludo</Label>
          <Textarea
            id="greeting"
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            placeholder="¡Hola! Soy el asistente de la barbería. ¿En qué te puedo ayudar?"
            maxLength={200}
            rows={3}
          />
          <p className="text-xs text-muted-foreground">{greeting.length}/200 caracteres</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setStep('tono')}>Atrás</Button>
          <Button onClick={() => setStep('resumen')}>Siguiente</Button>
        </div>
      </TabsContent>

      <TabsContent value="resumen" className="mt-6 space-y-4">
        <div className="border rounded-md p-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Nombre</span>
            <span className="font-medium">{agentName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Personalidad</span>
            <Badge variant="secondary">{personality}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tono</span>
            <Badge variant="secondary">{tone}</Badge>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground">Saludo</span>
            <span className="text-xs bg-muted p-2 rounded">{greeting}</span>
          </div>
        </div>
        {message && (
          <p className={message.startsWith('Error') ? 'text-destructive text-sm' : 'text-sm text-green-600'}>
            {message}
          </p>
        )}
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setStep('saludo')}>Atrás</Button>
          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? 'Guardando...' : 'Guardar configuración'}
          </Button>
        </div>
      </TabsContent>
    </Tabs>
  )
}
