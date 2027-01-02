import { useState } from 'react'
import { PageTable } from '@/components/PageTable'
import { getOperationLogPage } from '@/services/operationLog'
import type { OperationLog, OperationLogPageQuery } from '@/types/operationLog'
import { operationLogColumns } from './columns'
import { OperationLogFilters } from './components/OperationLogFilters'

export default function OperationLogPage() {
  const [input, setInput] = useState<OperationLogPageQuery>()

  return (
    <PageTable<OperationLog, OperationLogPageQuery>
      rowKey="id"
      columns={operationLogColumns}
      request={getOperationLogPage}
      renderFilters={(tools) => (
        <OperationLogFilters tools={tools} input={input} onSearch={setInput} />
      )}
      input={input}
    />
  )
}
