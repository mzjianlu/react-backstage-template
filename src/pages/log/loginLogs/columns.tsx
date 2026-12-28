import { EllipsisTooltip } from '@/components/EllipsisTooltip'
import { EmptyText } from '@/components/EmptyText'
import { LoginStatus, loginStatusText } from '@/constants/enums'
import { Tag } from 'antd'
import type { TableColumnsType } from 'antd'
import type { LoginLog } from '@/types/loginLog'

export const loginLogColumns: TableColumnsType<LoginLog> = [
  {
    title: '登录人',
    dataIndex: 'account',
    key: 'account',
    className: 'app-numeric',
    ellipsis: { showTitle: false },
    render: (account: string) => <EllipsisTooltip>{account}</EllipsisTooltip>,
  },
  {
    title: '登录IP',
    dataIndex: 'ip',
    key: 'ip',
    className: 'app-numeric',
    ellipsis: { showTitle: false },
    render: (ip: string) => <EllipsisTooltip>{ip}</EllipsisTooltip>,
  },
  {
    title: '登录地点',
    dataIndex: 'location',
    key: 'location',
    ellipsis: { showTitle: false },
    render: (location: string) => <EllipsisTooltip>{location}</EllipsisTooltip>,
  },
  {
    title: '操作系统',
    dataIndex: 'os',
    key: 'os',
    ellipsis: { showTitle: false },
    render: (os: string) => <EllipsisTooltip>{os}</EllipsisTooltip>,
  },
  {
    title: '登录状态',
    dataIndex: 'status',
    key: 'status',
    render: (status: LoginStatus) => (
      <Tag variant="filled" color={status === LoginStatus.Success ? 'success' : 'error'}>
        {loginStatusText(status)}
      </Tag>
    ),
  },
  {
    title: '操作信息',
    dataIndex: 'message',
    key: 'message',
    ellipsis: { showTitle: false },
    render: (message: string) => <EllipsisTooltip>{message}</EllipsisTooltip>,
  },
  {
    title: '登录时间',
    dataIndex: 'created_at',
    key: 'created_at',
    className: 'app-numeric',
    render: (value: string) => <EmptyText>{value}</EmptyText>,
  },
]
