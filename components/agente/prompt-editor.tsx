'use client'

import { useState, useTransition } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { updateSystemPrompt, resetSystemPrompt } from '@/lib/actions/agent'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

interface PromptEditorProps {
  initialPrompt: string
  updatedAt: string
}

export function PromptEditor({ initialPrompt, updatedAt }: PromptEditorProps) {
  const [prompt, setPrompt] = useState(initialPrompt)
  const [message, setMessage] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSave() {
    const fd = new FormData()
    fd.append('system_prompt', prompt)
    startTransition(async () => {
      const result = await updateSystemPrompt(fd)
      setMessage(result.error ? `Error: ${result.error}` : '¡Prompt guardado!')
    })
  }

  function handleReset() {
    startTransition(async () => {
      const result = await resetSystemPrompt()
      setMessage(result.error ? `Error: ${result.error}` : 'Prompt restaurado al default')
      if (!result.error) {
        window.location.reload()
      }
    })
  }

  const timeAgo = formatDistanceToNow(new Date(updatedAt), { addSuffix: true, locale: es })

  return (
    <div className="space-y-4">
      <Textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        className="min-h-[400px] font-mono text-sm"
        placeholder="Escribí el prompt del sistema aquí..."
      />
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Última actualización: {timeAgo}</p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset} disabled={isPending}>
            Restaurar default
          </Button>
          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? 'Guardando...' : 'Guardar'}
          </Button>
        </div>
      </div>
      {message && (
        <p className={message.startsWith('Error') ? 'text-destructive text-sm' : 'text-sm text-green-600'}>
          {message}
        </p>
      )}
    </div>
  )
}
