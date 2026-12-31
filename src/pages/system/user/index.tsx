import { useMemo, useState } from 'react'
import { PageTable } from '@/components/PageTable'
import { UserFilters } from './components/UserFilters'
import { Founder, Status } from '@/constants/enums'
import { useMessage } from '@/hooks/useMessage'
import { disableUser, enableUser, getUserPage } from '@/services/user'
import { readApiError } from '@/types/http'
import type { UserPageQuery, User } from '@/types/user'
import { UserCreateAction } from './components/CreateUserModal'
import { userColumns } from './columns'
import { UserBatchDelete } from './components/DeleteUserButton'

export default function UserPage() {
  const message = useMessage()
  const [input, setInput] = useState<UserPageQuery>()
  const [refresh, setRefresh] = useState(0)
  const reload = () => setRefresh((n) => n + 1)
  const columns = useMemo(
    () =>
      userColumns(async (id, status) => {
        const enabling = status === Status.Enabled
        try {
          const payload = enabling ? await enableUser({ id }) : await disableUser({ id })
          message(payload.type, payload.message)
          reload()
        } catch (err) {
          const failed = readApiError(err, enabling ? "启用失败" : "禁用失败")
          message(failed.type, failed.message)
          throw err
        }
      }, reload),
    [message],
  )

  return (
    <PageTable<User, UserPageQuery>
      rowKey="id"
      columns={columns}
      request={getUserPage}
      renderFilters={(tools) => (
        <UserFilters tools={tools} input={input} onSearch={setInput} />
      )}
      input={input}
      refresh={refresh}
      rowSelection={{
        getCheckboxProps: (record) => ({
          disabled: record.founder === Founder.Yes,
        }),
      }}
      batchActions={({ selectedRowKeys, onCleanSelected }) => (
        <UserBatchDelete
          ids={selectedRowKeys.map(String)}
          onDeleted={() => {
            onCleanSelected()
            reload()
          }}
        />
      )}
      actions={<UserCreateAction onCreated={reload} />}
    />
  )
}
