import { EllipsisTooltip } from '@/components/EllipsisTooltip'
import { EmptyText } from '@/components/EmptyText'
import { Permission } from '@/components/Permission'
import { StatusSwitch } from '@/components/PageTable'
import { Founder, Status, statusText } from '@/constants/enums'
import { Space } from 'antd'
import type { TableColumnsType } from 'antd'
import type { User } from '@/types/user'
import { UserDeleteOperation } from './components/DeleteUserButton'
import { UserEditOperation } from './components/EditUserModal'

export function userColumns(
  onSwitch: (id: string, status: Status) => Promise<void>,
  onUpdated: () => void,
): TableColumnsType<User> {
  return [
    { title: "手机号", dataIndex: 'phone', key: 'phone', className: 'app-numeric' },
    {
      title: "昵称",
      dataIndex: 'nickname',
      key: 'nickname',
      ellipsis: { showTitle: false },
      render: (nickname: string) => <EllipsisTooltip>{nickname}</EllipsisTooltip>,
    },
    {
      title: "角色",
      dataIndex: 'roles',
      key: 'roles',
      ellipsis: { showTitle: false },
      render: (roles: User['roles']) => (
        <EllipsisTooltip>{roles?.join('、')}</EllipsisTooltip>
      ),
    },
    {
      title: "状态",
      dataIndex: 'status',
      key: 'status',
      render: (status: Status, record) => (
        <Permission code="user:update" fallback={statusText(status)}>
          <StatusSwitch
            value={status}
            disabled={record.founder === Founder.Yes}
            onChange={(next) => onSwitch(record.id, next)}
          />
        </Permission>
      ),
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
          <UserEditOperation user={record} onUpdated={onUpdated} />
          <UserDeleteOperation user={record} onDeleted={onUpdated} />
        </Space>
      ),
    },
  ]
}
