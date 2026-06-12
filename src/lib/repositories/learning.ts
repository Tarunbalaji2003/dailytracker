import { api } from '../api'
import type { LearningPlan } from '../types'

export const learningRepo = {
  list: () => api.list<LearningPlan>('LearningPlan'),
  get: (id: string) => api.get<LearningPlan>('LearningPlan', id),
  create: (data: Partial<LearningPlan>) => api.create<LearningPlan>('LearningPlan', data),
  update: (id: string, data: Partial<LearningPlan>) => api.update<LearningPlan>('LearningPlan', id, data),
  delete: (id: string) => api.delete('LearningPlan', id),
}
