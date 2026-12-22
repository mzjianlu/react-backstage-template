/** 业务响应码。0 成功，-1 错误。 */
export const ApiCode = {
  Error: -1,
  Success: 0,
} as const

/** 提示类型，取值对齐 Ant Design Message。 */
export const ApiType = {
  Info: 0,
  Success: 1,
  Warning: 2,
  Error: 3,
} as const

export interface ApiBody<T> {
  code: number
  type: number
  message: string
  data: T
}

/** 请求失败。带上接口提示类型，便于按 type 弹出消息。 */
export class ApiError extends Error {
  readonly type: number

  constructor(type: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.type = type
  }
}

/** 从捕获的异常取出提示类型和文案。 */
export function readApiError(err: unknown, fallback = '请求失败') {
  if (err instanceof ApiError) {
    return { type: err.type, message: err.message || fallback }
  }
  if (err instanceof Error) {
    return { type: ApiType.Error, message: err.message || fallback }
  }
  return { type: ApiType.Error, message: fallback }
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

