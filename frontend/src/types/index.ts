export type Perfil = 'CLIENTE' | 'MECANICO' | 'ADMIN'

export interface AuthUser {
  id: string
  nome: string
  email: string
  perfil: Perfil
  clienteId?: string
}

export interface LoginRequest {
  email: string
  senha: string
}

export interface RegisterRequest {
  nome: string
  email: string
  senha: string
  telefone?: string
  cpf?: string
}

export interface AuthResponse {
  token: string
  perfil: Perfil
  nome: string
  clienteId?: string
}

export type StatusOS =
  | 'ABERTA'
  | 'EM_ANALISE'
  | 'AGUARDANDO_APROVACAO'
  | 'APROVADA'
  | 'EM_EXECUCAO'
  | 'FINALIZADA'
  | 'ENTREGUE'
  | 'CANCELADA'

export interface ItemServico {
  id: string
  descricao: string
  valorUnitario: number
  quantidade: number
  subtotal?: number
}

export interface ItemPeca {
  id: string
  pecaId?: string
  descricao: string
  valorUnitario: number
  quantidade: number
  subtotal?: number
}

export interface Moto {
  id: string
  clienteId: string
  marca: string
  modelo: string
  ano?: number
  anoModelo?: number
  placa?: string
  chassi?: string
  cor?: string
  kmAtual?: number
  ativa: boolean
}

export interface Cliente {
  id: string
  usuarioId: string
  nome: string
  cpf: string
  telefone?: string
  email?: string
}

export interface CriarOSRequest {
  clienteId: string
  motoId: string
  queixaCliente: string
}

export interface CriarMotoRequest {
  clienteId: string
  marca: string
  modelo: string
  ano?: number
  anoModelo?: number
  placa?: string
  chassi?: string
  cor?: string
  kmAtual?: number
}

export interface OrdemServico {
  id: string
  clienteId: string
  motoId: string
  mecanicoId?: string
  status: StatusOS
  queixaCliente: string
  diagnostico?: string
  motivoReprovacao?: string
  previsaoEntrega?: string
  criadaEm: string
  atualizadaEm?: string
  finalizadaEm?: string
  entregueEm?: string
  valorServicos?: number
  valorPecas?: number
  valorTotal?: number
  itensServico?: ItemServico[]
  itensPeca?: ItemPeca[]
}
