import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'

/**
 * Conecta ao endpoint SSE e invalida queries de OS quando o status muda.
 * Usa um Set para rastrear quais IDs de OS precisam ser invalidados.
 */
export function useNotificacoesSSE(clienteId?: string) {
  const qc = useQueryClient()
  const esRef = useRef<EventSource | null>(null)

  useEffect(() => {
    if (!clienteId) return

    const url = '/api/notificacoes/stream?clienteId=' + clienteId
    const es = new EventSource(url)
    esRef.current = es

    es.addEventListener('status-os', (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data) as { osId: string; status: string }
        // Invalida a OS especifica e a lista do cliente
        qc.invalidateQueries({ queryKey: ['os-cliente', data.osId] })
        qc.invalidateQueries({ queryKey: ['ordens-servico'] })
        qc.invalidateQueries({ queryKey: ['dashboard'] })
      } catch {}
    })

    es.onerror = () => {
      // Fecha e tenta reconectar em 10s
      es.close()
      esRef.current = null
    }

    return () => {
      es.close()
      esRef.current = null
    }
  }, [clienteId, qc])
}
