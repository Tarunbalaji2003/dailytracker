import { api } from '../api'
import type { Expense } from '../types'

export const expensesRepo = {
  list: () => api.list<Expense>('Expenses'),
  get: (id: string) => api.get<Expense>('Expenses', id),
  create: (data: Partial<Expense>) => api.create<Expense>('Expenses', data),
  update: (id: string, data: Partial<Expense>) => api.update<Expense>('Expenses', id, data),
  delete: (id: string) => api.delete('Expenses', id),
}
