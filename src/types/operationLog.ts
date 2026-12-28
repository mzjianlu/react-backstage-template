import type { OperationStatus } from '@/constants/enums'

export interface OperationLogPageQuery {
  nickname?: string
  module?: string
  ip?: string
  status?: OperationStatus
}

export interface OperationLog {
  id: string
  operator_id: string
  nickname: string
  module: string
  ip: string
  location: string
  status: OperationStatus
  created_at: string
}
