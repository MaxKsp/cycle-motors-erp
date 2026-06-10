export type StatusOS =
  | 'ABERTA' | 'EM_ANALISE' | 'AGUARDANDO_APROVACAO'
  | 'APROVADA' | 'EM_EXECUCAO' | 'FINALIZADA' | 'ENTREGUE' | 'CANCELADA'

export interface ItemServico {
  id: string
  descricao: string
  valorUnitario: number
  quantidade: number
  subtotal: number
}

export interface ItemPeca {
  id: string
  pecaId: string
  descricao: string
  valorUnitario: number
  quantidade: number
  subtotal: number
}

export interface OrdemServico {
  id: string
  clienteId: string
  motoId: string
  mecanicoId?: string
  queixaCliente: string
  diagnostico?: string
  motivoReprovacao?: string
  status: StatusOS
  valorServicos: number
  valorPecas: number
  valorTotal: number
  previsaoEntrega?: string
  criadaEm: string
  atualizadaEm: string
  finalizadaEm?: string
  entregueEm?: string
  itensServico: ItemServico[]
  itensPeca: ItemPeca[]
}

export interface Peca {
  id: string
  nome: string
  codigo?: string
  categoria?: string
  unidade?: string
  estoqueAtual: number
  estoqueMinimo: number
  valorUnitario: number
  ativa: boolean
  estoqueBaixo: boolean
}

export interface DashboardData {
  osPorStatus: Record<string, number>
  totais: {
    totalOs: number
    osAtivas: number
    osEntregues: number
    receitaTotal: number
  }
  receitaMensal: { mes: number; total: number }[]
  topServicos: { descricao: string; quantidade: number; total: number }[]
  topPecas: { descricao: string; quantidade: number; total: number }[]
  alertasEstoque: { id: string; nome: string; unidade: string; estoqueAtual: number; estoqueMinimo: number }[]
  abertasHoje: number
}
