import { api } from './api'
import type { Moto, CriarMotoRequest } from '../types'

export const motoService = {
  criar: async (data: CriarMotoRequest): Promise<Moto> => {
    const res = await api.post('/motos', data)
    return res.data
  },

  listarPorCliente: async (clienteId: string): Promise<Moto[]> => {
    const res = await api.get(`/motos/cliente/${clienteId}`)
    return res.data
  },

  buscarPorId: async (id: string): Promise<Moto> => {
    const res = await api.get(`/motos/${id}`)
    return res.data
  },
}
