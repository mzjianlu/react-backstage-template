import { useState } from 'react'
import { PageTable } from '@/components/PageTable'
import { getLoginLogPage } from '@/services/loginLog'
import type { LoginLog, LoginLogPageQuery } from '@/types/loginLog'
import { loginLogColumns } from './columns'
import { LoginLogFilters } from './components/LoginLogFilters'

export default function LoginLogPage() {
  const [input, setInput] = useState<LoginLogPageQuery>()

  return (
    <PageTable<LoginLog, LoginLogPageQuery>
      rowKey="id"
      columns={loginLogColumns}
      request={getLoginLogPage}
      renderFilters={(tools) => (
        <LoginLogFilters tools={tools} input={input} onSearch={setInput} />
      )}
      input={input}
    />
  )
}
