import { Input, Select } from 'antd'
import { useMemo, useState } from 'react'
import { PageTable, SearchField } from '@/components/PageTable'
import { Founder, statusOptions } from '@/constants/enums'
import { useMessage } from '@/hooks/useMessage'
import { getUserPage, switchUserStatus } from '@/services/user'
import { readApiError } from '@/types/http'
import type { UserPageQuery, User } from '@/types/user'
import { UserCreateAction } from './components/CreateUserModal'
import { userColumns } from './columns'
import { UserBatchDelete } from './components/DeleteUserButton'
import { useRoleOptions } from './useRoleOptions'

export default function UserPage() {
  const message = useMessage()
  const [input, setInput] = useState<UserPageQuery>()
  const [refresh, setRefresh] = useState(0)
  const reload = () => setRefresh((n) => n + 1)
  const roles = useRoleOptions()
  const columns = useMemo(
    () =>
      userColumns(async (id, status) => {
        try {
          const payload = await switchUserStatus({ id, status })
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
    <PageTable<User, UserPageQuery>
      rowKey="id"
      columns={columns}
      request={getUserPage}
      title={"用户表格"}
      input={input}
      refresh={refresh}
      search={{
        onSearch: setInput,
        children: (
          <>
            <SearchField name="nickname" label="昵称">
              <Input placeholder="请输入" allowClear />
            </SearchField>
            <SearchField name="phone" label="手机号">
              <Input placeholder="请输入" allowClear />
            </SearchField>
            <SearchField name="roles" label="角色">
              <Select
                placeholder="请选择"
                allowClear
                showSearch
                mode="multiple"
                optionFilterProp="label"
                options={roles}
              />
            </SearchField>
            <SearchField name="status" label="状态">
              <Select placeholder="请选择" allowClear options={statusOptions} />
            </SearchField>
          </>
        ),
      }}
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
