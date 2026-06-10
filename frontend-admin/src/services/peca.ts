import { api } from './api'
import type { Peca } from '../types'

export type NovaPeca = Omit<Peca, 'id' | 'ativa' | 'estoqueBaixo'>

export const pecaService = {
  listar: async (): Promise<Peca[]> => (await api.get('/pecas')).data,
  estoqueBaixo: async (): Promise<Peca[]> => (await api.get('/pecas/estoque-baixo')).data,
  criar: async (data: NovaPeca): Promise<Peca> => (await api.post('/pecas', data)).data,
  atualizar: async (id: string, data: Partial<NovaPeca>): Promise<Peca> => (await api.put(`/pecas/${id}`, data)).data,
  ajustarEstoque: async (id: string, delta: number): Promise<Peca> =>
    (await api.patch(`/pecas/${id}/estoque`, null, { params: { delta } })).data,
}
