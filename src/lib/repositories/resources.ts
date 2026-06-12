import { api } from '../api'
import type { Resource } from '../types'

export const resourcesRepo = {
  list: () => api.list<Resource>('Resources'),
  get: (id: string) => api.get<Resource>('Resources', id),
  create: (data: Partial<Resource>) => api.create<Resource>('Resources', data),
  update: (id: string, data: Partial<Resource>) => api.update<Resource>('Resources', id, data),
  delete: (id: string) => api.delete('Resources', id),
}
