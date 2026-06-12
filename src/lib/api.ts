import type { EntityName } from './types'

const API_URL = import.meta.env.VITE_API_URL as string
const API_TOKEN = import.meta.env.VITE_API_TOKEN as string

interface ApiResponse<T> {
  success: boolean
  data: T
  error?: string
}

async function request<T>(
  method: 'GET' | 'POST',
  params: Record<string, string>,
  body?: Record<string, unknown>,
): Promise<T> {
  const url = new URL(API_URL)
  url.searchParams.set('token', API_TOKEN)
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v)
  }

  const res = await fetch(url.toString(), {
    method,
    headers: { 'Content-Type': 'text/plain' },
    body: body ? JSON.stringify(body) : undefined,
    redirect: 'follow',
  })

  if (!res.ok) throw new Error(`API error: ${res.status}`)
  const json = (await res.json()) as ApiResponse<T>
  if (!json.success) throw new Error(json.error ?? 'Unknown API error')
  return json.data
}

export const api = {
  list<T>(sheet: EntityName): Promise<T[]> {
    return request<T[]>('GET', { action: 'list', sheet })
  },

  get<T>(sheet: EntityName, id: string): Promise<T> {
    return request<T>('GET', { action: 'get', sheet, id })
  },

  create<T>(sheet: EntityName, data: Partial<T>): Promise<T> {
    return request<T>('POST', { action: 'create', sheet }, data as Record<string, unknown>)
  },

  update<T>(sheet: EntityName, id: string, data: Partial<T>): Promise<T> {
    return request<T>('POST', { action: 'update', sheet, id }, data as Record<string, unknown>)
  },

  delete(sheet: EntityName, id: string): Promise<{ deleted: boolean }> {
    return request('POST', { action: 'delete', sheet, id })
  },
}
