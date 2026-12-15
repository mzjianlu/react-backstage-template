import { get, post } from '@/utils/request'
import type { Founder, CreateFounderRequest } from '@/types/init'

/** 获取初始化信息。不携带令牌，没有创始人时为空。 */
export function getFounder() {
  return get<Founder | null>('/init', { skipAuth: true })
}

/** 创建创始人。不携带令牌。 */
export function createFounder(data: CreateFounderRequest) {
  return post<Founder>('/init', data, { skipAuth: true })
}
