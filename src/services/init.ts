import { get, post } from '@/utils/request'
import type { Founder } from '@/constants/enums'
import type { CreateFounderRequest } from '@/types/init'

/** 检查是否已有创始人。不携带令牌，返回创始人枚举。 */
export function getInitStatus() {
  return get<Founder>('/init/status', { skipAuth: true })
}

/** 创建创始人。不携带令牌。初始化只记录状态，不使用返回的用户。 */
export function createFounder(data: CreateFounderRequest) {
  return post<unknown>('/init', data, { skipAuth: true })
}
