import type { StatusOS } from '../../types'
import { CheckCircle, Clock, XCircle } from 'lucide-react'

const STEPS: { status: StatusOS; label: string }[] = [
  { status: 'ABERTA',               label: 'Recebida' },
  { status: 'EM_ANALISE',           label: 'Em Análise' },
  { status: 'AGUARDANDO_APROVACAO', label: 'Orçamento' },
  { status: 'APROVADA',             label: 'Aprovada' },
  { status: 'EM_EXECUCAO',          label: 'Execução' },
  { status: 'FINALIZADA',           label: 'Pronta' },
  { status: 'ENTREGUE',             label: 'Entregue' },
]

const ORDER: Record<StatusOS, number> = {
  ABERTA: 0, EM_ANALISE: 1, AGUARDANDO_APROVACAO: 2,
  APROVADA: 3, EM_EXECUCAO: 4, FINALIZADA: 5, ENTREGUE: 6, CANCELADA: -1,
}

interface Props {
  status: StatusOS
}

export function OSTimeline({ status }: Props) {
  if (status === 'CANCELADA') {
    return (
      <div className="flex items-center gap-3 text-red-400 bg-red-900/20 border border-red-800 rounded-xl p-4">
        <XCircle size={20} />
        <span className="font-medium">Ordem de serviço cancelada</span>
      </div>
    )
  }

  const currentIdx = ORDER[status]

  return (
    <div className="w-full">
      <div className="flex items-center">
        {STEPS.map((step, idx) => {
          const done    = idx < currentIdx
          const current = idx === currentIdx
          const future  = idx > currentIdx

          return (
            <div key={step.status} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all
                  ${done    ? 'bg-dourado border-dourado text-preto' : ''}
                  ${current ? 'bg-vermelho border-vermelho text-texto animate-pulse' : ''}
                  ${future  ? 'bg-preto-muted border-borda text-gray-600' : ''}`}>
                  {done ? <CheckCircle size={18} /> : <Clock size={16} />}
                </div>
                <span className={`text-xs font-medium text-center leading-tight max-w-[60px]
                  ${done || current ? 'text-texto' : 'text-gray-600'}`}>
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 transition-all
                  ${idx < currentIdx ? 'bg-dourado' : 'bg-preto-muted'}`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
