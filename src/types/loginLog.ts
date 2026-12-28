import type { LoginStatus } from '@/constants/enums'

export interface LoginLogPageQuery {
  account?: string
  ip?: string
  status?: LoginStatus
}

export interface LoginLog {
  id: string
  account: string
  ip: string
  location: string
  os: string
  status: LoginStatus
  message: string
  created_at: string
}
