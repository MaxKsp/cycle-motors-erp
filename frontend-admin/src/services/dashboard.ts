import { api } from './api'
import type { DashboardData } from '../types'

export const dashboardService = {
  buscar: async (): Promise<DashboardData> => (await api.get('/dashboard')).data,
}
