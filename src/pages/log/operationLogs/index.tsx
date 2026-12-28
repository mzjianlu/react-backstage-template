import { PageTable } from '@/components/PageTable'
import { getOperationLogPage } from '@/services/operationLog'
import type { OperationLog, OperationLogPageQuery } from '@/types/operationLog'
import { operationLogColumns } from './columns'

export default function OperationLogPage() {
  return (
    <div className="app-list app-stack flex h-full min-h-0 flex-col overflow-hidden">
      <PageTable<OperationLog, OperationLogPageQuery>
        rowKey="id"
        columns={operationLogColumns}
        request={getOperationLogPage}
        title="操作日志"
      />
    </div>
  )
}
