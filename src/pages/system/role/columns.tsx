import { EllipsisTooltip } from '@/components/EllipsisTooltip'
import { EmptyText } from '@/components/EmptyText'
import { Permission } from '@/components/Permission'
import { StatusSwitch } from '@/components/PageTable'
import { Founder, Status, statusText } from '@/constants/enums'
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
    {
      title: "角色名称",
      dataIndex: 'name',
      key: 'name',
      ellipsis: { showTitle: false },
      render: (name: string) => <EllipsisTooltip>{name}</EllipsisTooltip>,
    },
    {
      title: "角色编码",
      dataIndex: 'code',
      key: 'code',
      ellipsis: { showTitle: false },
      render: (code: string) => <EllipsisTooltip>{code}</EllipsisTooltip>,
    },
    {
      title: "所属用户",
      dataIndex: ['owner', 'nickname'],
      key: 'owner',
      ellipsis: { showTitle: false },
      render: (_, record) => <EllipsisTooltip>{record.owner?.nickname}</EllipsisTooltip>,
    },
    {
      title: "状态",
      dataIndex: 'status',
      key: 'status',
      render: (status: Status, record) => (
        <Permission code="role:update" fallback={statusText(status)}>
          <StatusSwitch
            value={status}
            disabled={record.builtin === Founder.Yes}
            onChange={(next) => onSwitch(record.id, next)}
          />
        </Permission>
      ),
    },
    {
      title: "描述",
      dataIndex: 'description',
      key: 'description',
      ellipsis: { showTitle: false },
      render: (description: string) => <EllipsisTooltip>{description}</EllipsisTooltip>,
    },
    {
      title: "创建时间",
      dataIndex: 'created_at',
      key: 'created_at',
      className: 'app-numeric',
      render: (value: string) => <EmptyText>{value}</EmptyText>,
    },
    {
      title: "操作",
      key: 'operations',
      render: (_, record) => (
        <Space size={16}>
          <RoleMenusOperation role={record} onSaved={onUpdated} />
          <RoleEditOperation role={record} onUpdated={onUpdated} />
          <RoleDeleteOperation role={record} onDeleted={onUpdated} />
        </Space>
      ),
    },
  ]
}
