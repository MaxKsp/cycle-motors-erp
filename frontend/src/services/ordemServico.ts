import { api } from './api'
import type { OrdemServico, CriarOSRequest } from '../types'

export const ordemServicoService = {
  criar:          async (data: CriarOSRequest): Promise<OrdemServico> => (await api.post('/ordens-servico', data)).data,
  buscarPorId:    async (id: string): Promise<OrdemServico>           => (await api.get(`/ordens-servico/${id}`)).data,
  porCliente:     async (clienteId: string): Promise<OrdemServico[]>  => (await api.get(`/ordens-servico/cliente/${clienteId}`)).data,
  listarPorCliente: async (clienteId: string): Promise<OrdemServico[]>=> (await api.get(`/ordens-servico/cliente/${clienteId}`)).data,
  listarPorMoto:  async (motoId: string): Promise<OrdemServico[]>     => (await api.get(`/ordens-servico/moto/${motoId}`)).data,
  atualizarStatus: async (id: string, status: string): Promise<OrdemServico> =>
    (await api.patch(`/ordens-servico/${id}/status`, null, { params: { status } })).data,
  aprovar:  async (id: string): Promise<OrdemServico> => (await api.post(`/ordens-servico/${id}/aprovar`)).data,
  reprovar: async (id: string, motivo: string): Promise<OrdemServico> =>
    (await api.post(`/ordens-servico/${id}/reprovar`, { motivo })).data,
}
