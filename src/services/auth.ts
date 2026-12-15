import { post } from '@/utils/request'
import type { LoginRequest, LoginResponse } from '@/types/auth'

/** 用户登录（手机号）。 */
export function login(data: LoginRequest) {
  return post<LoginResponse>('/login', data)
}

/** 退出登录，删除服务端令牌。 */
export function logout() {
  return post<null>('/logout')
}
