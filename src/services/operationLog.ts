import { post } from '@/utils/request'
import type { Page, PageRequest } from '@/types/http'
import type { OperationLog, OperationLogPageQuery } from '@/types/operationLog'

/** 获取操作日志分页。 */
export function getOperationLogPage(data: PageRequest<OperationLogPageQuery>) {
  return post<Page<OperationLog>>('/operationLog/page', data)
}
