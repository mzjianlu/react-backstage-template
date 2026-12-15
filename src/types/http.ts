export interface ApiBody<T> {
  code: number
  message: string
  data: T
}

export interface PageRequest<T = unknown> {
  current: number
  size: number
  input?: T
}

export interface Page<T> {
  current: number
  size: number
  total: number
  records: T[]
  hasMore: boolean
}

