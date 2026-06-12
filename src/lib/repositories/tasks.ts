import { api } from '../api'
import type { ProjectTask } from '../types'

export const tasksRepo = {
  list: () => api.list<ProjectTask>('ProjectTasks'),
  get: (id: string) => api.get<ProjectTask>('ProjectTasks', id),
  create: (data: Partial<ProjectTask>) => api.create<ProjectTask>('ProjectTasks', data),
  update: (id: string, data: Partial<ProjectTask>) => api.update<ProjectTask>('ProjectTasks', id, data),
  delete: (id: string) => api.delete('ProjectTasks', id),
}
