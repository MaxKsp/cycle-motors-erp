import type { StatusOS } from '../../types'

const config: Record<StatusOS, { label: string; cls: string }> = {
  ABERTA:                { label: 'Aberta',             cls: 'bg-blue-900/40 text-blue-300 border border-blue-800' },
  EM_ANALISE:            { label: 'Em Análise',         cls: 'bg-yellow-900/40 text-yellow-300 border border-yellow-800' },
  AGUARDANDO_APROVACAO:  { label: 'Aguard. Aprovação',  cls: 'bg-orange-900/40 text-orange-300 border border-orange-800' },
  APROVADA:              { label: 'Aprovada',           cls: 'bg-emerald-900/40 text-emerald-300 border border-emerald-800' },
  EM_EXECUCAO:           { label: 'Em Execução',        cls: 'bg-purple-900/40 text-purple-300 border border-purple-800' },
  FINALIZADA:            { label: 'Finalizada',         cls: 'bg-teal-900/40 text-teal-300 border border-teal-800' },
  ENTREGUE:              { label: 'Entregue',           cls: 'bg-green-900/40 text-green-300 border border-green-800' },
  CANCELADA:             { label: 'Cancelada',          cls: 'bg-red-900/40 text-red-400 border border-red-900' },
}

export function StatusBadge({ status, size = 'md' }: { status: StatusOS; size?: 'sm' | 'md' }) {
  const { label, cls } = config[status] ?? { label: status, cls: 'bg-gray-800 text-gray-400' }
  return (
    <span className={`inline-flex items-center rounded-full font-semibold ${cls} ${size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1'}`}>
      {label}
    </span>
  )
}
