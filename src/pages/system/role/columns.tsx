import { Permission } from '@/components/Permission'
import { StatusSwitch } from '@/components/PageTable'
import { Status, statusText } from '@/constants/enums'
import { isAdminRole } from '@/utils/admin'
import { Space } from 'antd'
import type { TableColumnsType } from 'antd'
import type { Role } from '@/types/role'
import { RoleDeleteOperation } from './components/DeleteRoleButton'
import { RoleEditOperation } from './components/EditRoleModal'
import { RoleMenusOperation } from './components/RoleMenuModal'

export function roleColumns(
  onSwitch: (id: string, status: Status) => Promise<void>,
  onUpdated: () => void,
): TableColumnsType<Role> {
  return [
    { title: "角色名称", dataIndex: 'name', key: 'name', ellipsis: true },
    { title: "角色编码", dataIndex: 'code', key: 'code', ellipsis: true },
    { title: "描述", dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: "状态",
      dataIndex: 'status',
      key: 'status',
      render: (status: Status, record) => (
        <Permission code="role:update" fallback={statusText(status)}>
          <StatusSwitch
            value={status}
            disabled={isAdminRole(record.code)}
            onChange={(next) => onSwitch(record.id, next)}
          />
        </Permission>
      ),
    },
    {
      title: "创建时间",
      dataIndex: 'created_at',
      key: 'created_at',
      render: (value: string) => value || '—',
    },
    {
      title: "操作",
      key: 'operations',
      render: (_, record) => (
        <Space size={16}>
          <RoleEditOperation role={record} onUpdated={onUpdated} />
          <RoleMenusOperation role={record} onSaved={onUpdated} />
          <RoleDeleteOperation role={record} onDeleted={onUpdated} />
        </Space>
      ),
    },
  ]
}
