import type { LoginStatus } from '@/constants/enums'

export interface LoginLogPageQuery {
  owner_id?: string
}

export interface LoginLog {
  id: string
  owner_id: string
  account: string
  ip: string
  location: string
  os: string
  status: LoginStatus
  message: string
  created_at: string
}
