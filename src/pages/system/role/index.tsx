import { App, Input, Select } from 'antd'
import { useMemo, useState } from 'react'
import { PageTable, SearchField } from '@/components/PageTable'
import { Status, statusOptions } from '@/constants/enums'
import { isAdminRole } from '@/utils/admin'
import { getRolePage, switchRoleStatus } from '@/services/role'
import type { Role, RolePageQuery } from '@/types/role'
import { RoleCreateAction } from './components/CreateRoleModal'
import { roleColumns } from './columns'
import { RoleBatchDelete } from './components/DeleteRoleButton'

export default function RolePage() {
  const { message } = App.useApp()
  const [input, setInput] = useState<RolePageQuery>()
  const [refresh, setRefresh] = useState(0)
  const reload = () => setRefresh((n) => n + 1)
  const columns = useMemo(
    () =>
      roleColumns(async (id, status) => {
        try {
          await switchRoleStatus({ id, status })
          message.success(status === Status.Enabled ? "已启用" : "已禁用")
          reload()
        } catch (err) {
          message.error(err instanceof Error ? err.message : "切换状态失败")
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
      title={"角色表格"}
      input={input}
      refresh={refresh}
      search={{
        onSearch: setInput,
        children: (
          <>
            <SearchField name="name" label="角色名称">
              <Input placeholder="请输入" allowClear />
            </SearchField>
            <SearchField name="code" label="角色编码">
              <Input placeholder="请输入" allowClear />
            </SearchField>
            <SearchField name="status" label="状态">
              <Select placeholder="请选择" allowClear options={statusOptions} />
            </SearchField>
          </>
        ),
      }}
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
  )
}
