'use client'

import { useEffect, useRef } from 'react'

export function ChatScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight
    }
  }, [])

  return (
    <div ref={ref} className="flex-1 overflow-y-auto p-4 space-y-3">
      {children}
    </div>
  )
}
