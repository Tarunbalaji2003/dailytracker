import { api } from '../api'
import type { Project } from '../types'

export const projectsRepo = {
  list: () => api.list<Project>('Projects'),
  get: (id: string) => api.get<Project>('Projects', id),
  create: (data: Partial<Project>) => api.create<Project>('Projects', data),
  update: (id: string, data: Partial<Project>) => api.update<Project>('Projects', id, data),
  delete: (id: string) => api.delete('Projects', id),
}
