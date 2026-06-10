import { api } from './api'
import type { OrdemServico, StatusOS } from '../types'

export const osService = {
  listarTodas: async (): Promise<OrdemServico[]> => {
    const r = await api.get('/ordens-servico?size=500')
    return r.data.content ?? r.data   // suporte ao novo formato paginado
  },
  buscarPorId: async (id: string): Promise<OrdemServico> => (await api.get(`/ordens-servico/${id}`)).data,
  atualizarStatus: async (id: string, status: StatusOS): Promise<OrdemServico> =>
    (await api.patch(`/ordens-servico/${id}/status`, null, { params: { status } })).data,
  atribuirMecanico: async (id: string, mecanicoId: string): Promise<OrdemServico> =>
    (await api.patch(`/ordens-servico/${id}/mecanico`, null, { params: { mecanicoId } })).data,
  adicionarServico: async (id: string, data: { descricao: string; valorUnitario: number; quantidade: number }): Promise<OrdemServico> =>
    (await api.post(`/ordens-servico/${id}/servicos`, data)).data,
  prazoSugerido: async (mecanicoId: string): Promise<string> =>
    (await api.get('/ordens-servico/prazo-sugerido', { params: { mecanicoId } })).data.prazoSugerido,
}
