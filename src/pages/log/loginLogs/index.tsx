import { PageTable } from '@/components/PageTable'
import { getLoginLogPage } from '@/services/loginLog'
import type { LoginLog, LoginLogPageQuery } from '@/types/loginLog'
import { loginLogColumns } from './columns'

export default function LoginLogPage() {
  return (
    <div className="app-list app-stack flex h-full min-h-0 flex-col overflow-hidden">
      <PageTable<LoginLog, LoginLogPageQuery>
        rowKey="id"
        columns={loginLogColumns}
        request={getLoginLogPage}
        title="登录日志"
      />
    </div>
  )
}
