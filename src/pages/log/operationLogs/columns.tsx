import { EllipsisTooltip } from '@/components/EllipsisTooltip'
import { EmptyText } from '@/components/EmptyText'
import { OperationStatus, operationStatusText } from '@/constants/enums'
import { Tag } from 'antd'
import type { TableColumnsType } from 'antd'
import type { OperationLog } from '@/types/operationLog'

export const operationLogColumns: TableColumnsType<OperationLog> = [
  {
    title: '操作人',
    dataIndex: 'nickname',
    key: 'nickname',
    ellipsis: { showTitle: false },
    render: (nickname: string) => <EllipsisTooltip>{nickname}</EllipsisTooltip>,
  },
  {
    title: '操作模块',
    dataIndex: 'module',
    key: 'module',
    ellipsis: { showTitle: false },
    render: (module: string) => <EllipsisTooltip>{module}</EllipsisTooltip>,
  },
  {
    title: '操作IP',
    dataIndex: 'ip',
    key: 'ip',
    className: 'app-numeric',
    ellipsis: { showTitle: false },
    render: (ip: string) => <EllipsisTooltip>{ip}</EllipsisTooltip>,
  },
  {
    title: '操作地点',
    dataIndex: 'location',
    key: 'location',
    ellipsis: { showTitle: false },
    render: (location: string) => <EllipsisTooltip>{location}</EllipsisTooltip>,
  },
  {
    title: '操作状态',
    dataIndex: 'status',
    key: 'status',
    render: (status: OperationStatus) => (
      <Tag variant="filled" color={status === OperationStatus.Success ? 'success' : 'error'}>
        {operationStatusText(status)}
      </Tag>
    ),
  },
  {
    title: '操作时间',
    dataIndex: 'created_at',
    key: 'created_at',
    className: 'app-numeric',
    render: (value: string) => <EmptyText>{value}</EmptyText>,
  },
]
