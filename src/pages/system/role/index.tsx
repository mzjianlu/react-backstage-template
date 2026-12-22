import { Input, Select } from 'antd'
import { useMemo, useState } from 'react'
import { PageTable } from '@/components/PageTable'
import { SearchField, SearchForm } from '@/components/SearchForm'
import { statusOptions } from '@/constants/enums'
import { useMessage } from '@/hooks/useMessage'
import { isAdminRole } from '@/utils/admin'
import { getRolePage, switchRoleStatus } from '@/services/role'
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
        try {
          const payload = await switchRoleStatus({ id, status })
          message(payload.type, payload.message)
          reload()
        } catch (err) {
          const failed = readApiError(err, "切换状态失败")
          message(failed.type, failed.message)
          throw err
        }
      }, reload),
    [message],
  )

  return (
    <div className="app-list app-stack flex h-full min-h-0 flex-col overflow-hidden">
      <SearchForm<RolePageQuery> onSearch={setInput}>
        <SearchField name="name" label="角色名称">
          <Input placeholder="请输入" allowClear />
        </SearchField>
        <SearchField name="code" label="角色编码">
          <Input placeholder="请输入" allowClear />
        </SearchField>
        <SearchField name="status" label="状态">
          <Select placeholder="请选择" allowClear options={statusOptions} />
        </SearchField>
      </SearchForm>
      <PageTable<Role, RolePageQuery>
        rowKey="id"
        columns={columns}
        request={getRolePage}
        title={"角色列表"}
        input={input}
        refresh={refresh}
        rowSelection={{
          getCheckboxProps: (record) => ({
            disabled: isAdminRole(record.code),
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
    </div>
  )
}
