import type { OperationStatus } from '@/constants/enums'

export interface OperationLogPageQuery {
  owner_id?: string
}

export interface OperationLog {
  id: string
  owner_id: string
  nickname: string
  module: string
  ip: string
  location: string
  status: OperationStatus
  created_at: string
}
