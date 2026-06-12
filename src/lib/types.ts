export interface Activity {
  id: string
  date: string
  title: string
  category: string
  status: string
  duration_min: number
  notes: string
  created_at: string
}

export interface Reminder {
  id: string
  title: string
  description: string
  remind_at_iso: string
  repeat: 'none' | 'daily' | 'weekly' | 'monthly'
  channel: 'push' | 'email' | 'telegram'
  status: 'pending' | 'sent' | 'dismissed'
  created_at: string
}

export interface LearningPlan {
  id: string
  topic: string
  goal: string
  start_date: string
  target_date: string
  progress_pct: number
  status: string
  notes: string
}

export interface Project {
  id: string
  name: string
  description: string
  status: 'active' | 'paused' | 'done'
  priority: string
  start_date: string
  due_date: string
  tags: string
}

export interface ProjectTask {
  id: string
  project_id: string
  title: string
  status: 'todo' | 'doing' | 'done' | 'blocked'
  priority: string
  due_date: string
  worked_minutes: number
  notes: string
}

export interface Expense {
  id: string
  date: string
  amount: number
  currency: string
  category: string
  description: string
  payment_method: string
  tags: string
}

export interface Resource {
  id: string
  title: string
  url: string
  type: 'doc' | 'youtube' | 'github' | 'article' | 'other'
  tags: string
  added_at: string
  notes: string
  favorite: boolean
}

export interface ConfigEntry {
  key: string
  value: string
}

export type EntityName =
  | 'Activities'
  | 'Reminders'
  | 'LearningPlan'
  | 'Projects'
  | 'ProjectTasks'
  | 'Expenses'
  | 'Resources'
  | 'Config'
