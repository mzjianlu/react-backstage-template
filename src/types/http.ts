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

/** 不分页的列表查询。只有筛选条件，没有 current、size。 */
export interface ListRequest<T = unknown> {
  input?: T
}

export interface Page<T> {
  current: number
  size: number
  total: number
  records: T[]
  hasMore: boolean
}

