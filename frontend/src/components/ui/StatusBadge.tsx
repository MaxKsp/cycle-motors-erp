import type { StatusOS } from '../../types'

const STATUS_LABELS: Record<StatusOS, string> = {
  ABERTA:               'Aberta',
  EM_ANALISE:           'Em Análise',
  AGUARDANDO_APROVACAO: 'Aguardando Aprovação',
  APROVADA:             'Aprovada',
  EM_EXECUCAO:          'Em Execução',
  FINALIZADA:           'Finalizada',
  ENTREGUE:             'Entregue',
  CANCELADA:            'Cancelada',
}

const STATUS_CLASSES: Record<StatusOS, string> = {
  ABERTA:               'badge-aberta',
  EM_ANALISE:           'badge-em_analise',
  AGUARDANDO_APROVACAO: 'badge-aguardando',
  APROVADA:             'badge-aprovada',
  EM_EXECUCAO:          'badge-em_execucao',
  FINALIZADA:           'badge-finalizada',
  ENTREGUE:             'badge-entregue',
  CANCELADA:            'badge-cancelada',
}

interface Props {
  status: StatusOS
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'md' }: Props) {
  return (
    <span className={`inline-flex items-center rounded-full border font-medium
      ${size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'}
      ${STATUS_CLASSES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}
