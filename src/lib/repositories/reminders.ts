import { api } from '../api'
import type { Reminder } from '../types'

export const remindersRepo = {
  list: () => api.list<Reminder>('Reminders'),
  get: (id: string) => api.get<Reminder>('Reminders', id),
  create: (data: Partial<Reminder>) => api.create<Reminder>('Reminders', data),
  update: (id: string, data: Partial<Reminder>) => api.update<Reminder>('Reminders', id, data),
  delete: (id: string) => api.delete('Reminders', id),
}
