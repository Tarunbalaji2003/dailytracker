import { api } from '../api'
import type { Activity } from '../types'

export const activitiesRepo = {
  list: () => api.list<Activity>('Activities'),
  get: (id: string) => api.get<Activity>('Activities', id),
  create: (data: Partial<Activity>) => api.create<Activity>('Activities', data),
  update: (id: string, data: Partial<Activity>) => api.update<Activity>('Activities', id, data),
  delete: (id: string) => api.delete('Activities', id),
}
