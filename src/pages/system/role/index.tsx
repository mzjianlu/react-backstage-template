import { useMemo, useState } from 'react'
import { PageTable } from '@/components/PageTable'
import { RoleFilters } from './components/RoleFilters'
import { Founder, Status } from '@/constants/enums'
import { useMessage } from '@/hooks/useMessage'
import { disableRole, enableRole, getRolePage } from '@/services/role'
import { readApiError } from '@/types/http'
import type { Role, RolePageQuery } from '@/types/role'
import { RoleCreateAction } from './components/CreateRoleModal'
import { roleColumns } from './columns'
import { RoleBatchDelete } from './components/DeleteRoleButton'

export default function RolePage() {
  const message = useMessage()
  const [input, setInput] = useState<RolePageQuery>()
  const [refresh, setRefresh] = useState(0)
  const reload = () => setRefresh((n) => n + 1)
  const columns = useMemo(
    () =>
      roleColumns(async (id, status) => {
        const enabling = status === Status.Enabled
        try {
          const payload = enabling ? await enableRole({ id }) : await disableRole({ id })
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
    <PageTable<Role, RolePageQuery>
      rowKey="id"
      columns={columns}
      request={getRolePage}
      renderFilters={(tools) => (
        <RoleFilters tools={tools} input={input} onSearch={setInput} />
      )}
      input={input}
      refresh={refresh}
      rowSelection={{
        getCheckboxProps: (record) => ({
          disabled: record.builtin === Founder.Yes,
        }),
      }}
      batchActions={({ selectedRowKeys, onCleanSelected }) => (
        <RoleBatchDelete
          ids={selectedRowKeys.map(String)}
          onDeleted={() => {
            onCleanSelected()
            reload()
          }}
        />
      )}
      actions={<RoleCreateAction onCreated={reload} />}
    />
  )
}
