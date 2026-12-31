import { ReloadOutlined, SettingOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Checkbox, Dropdown, Space, Table, Tooltip, theme as antdTheme } from 'antd'
import type { TableColumnsType, TableProps } from 'antd'
import type { Key, ReactNode } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useMessage } from '@/hooks/useMessage'
import { readApiError, type ApiBody, type ListRequest, type Page, type PageRequest } from '@/types/http'
import { useThemeStore } from '@/stores'

type PageTableBase<T extends object, Q> = Omit<
  TableProps<T>,
  'dataSource' | 'loading' | 'pagination' | 'onChange' | 'size' | 'title' | 'rowSelection'
> & {
  input?: Q
  title?: ReactNode
  actions?: ReactNode
  renderFilters?: (tools: ReactNode) => ReactNode
  refresh?: number
  rowSelection?: Pick<NonNullable<TableProps<T>['rowSelection']>, 'getCheckboxProps'>
  batchActions?: (ctx: { selectedRowKeys: Key[]; onCleanSelected: () => void }) => ReactNode
}

type PageTableProps<T extends object, Q = unknown> =
  | (PageTableBase<T, Q> & {
      pagination?: true
      request: (params: PageRequest<Q>) => Promise<ApiBody<Page<T>>>
    })
  | (PageTableBase<T, Q> & {
      pagination: false
      request: (params: ListRequest<Q>) => Promise<ApiBody<T[]>>
    })

function columnKey<T>(col: TableColumnsType<T>[number]) {
  return String((col as { key?: string; dataIndex?: string }).key ?? (col as { dataIndex?: string }).dataIndex ?? '')
}

const defaultSize = 20

export default function PageTable<T extends object, Q = unknown>(props: PageTableProps<T, Q>) {
  const {
    request,
    input,
    columns,
    title,
    actions,
    renderFilters,
    refresh = 0,
    rowSelection,
    batchActions,
    rowKey = 'id',
    scroll,
    pagination = true,
    ...tableProps
  } = props
  const paged = pagination !== false
  const message = useMessage()
  const { token } = antdTheme.useToken()
  const [current, setCurrent] = useState(1)
  const [size, setSize] = useState(defaultSize)
  const [total, setTotal] = useState(0)
  const [records, setRecords] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const tableSize = useThemeStore((state) => state.tableSize)
  const [reloadKey, setReloadKey] = useState(0)
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([])
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([])
  const [scrollY, setScrollY] = useState<number>()
  const tableWrapRef = useRef<HTMLDivElement>(null)

  const [trackedInput, setTrackedInput] = useState(input)
  if (trackedInput !== input) {
    setTrackedInput(input)
    setCurrent(1)
    setSelectedRowKeys([])
  }

  const [trackedRefresh, setTrackedRefresh] = useState(refresh)
  if (trackedRefresh !== refresh) {
    setTrackedRefresh(refresh)
    setSelectedRowKeys([])
  }

  const [requestMark, setRequestMark] = useState({
    paged,
    current,
    size,
    input,
    reloadKey,
    refresh,
    request,
    message,
  })
  if (
    requestMark.paged !== paged ||
    requestMark.current !== current ||
    requestMark.size !== size ||
    requestMark.input !== input ||
    requestMark.reloadKey !== reloadKey ||
    requestMark.refresh !== refresh ||
    requestMark.request !== request ||
    requestMark.message !== message
  ) {
    setRequestMark({ paged, current, size, input, reloadKey, refresh, request, message })
    setLoading(true)
  }

  useEffect(() => {
    let cancelled = false
    const load = paged
      ? (request as (params: PageRequest<Q>) => Promise<ApiBody<Page<T>>>)({ current, size, input })
      : (request as (params: ListRequest<Q>) => Promise<ApiBody<T[]>>)({ input })
    load
      .then((payload) => {
        if (cancelled) return
        const data = payload.data
        if (Array.isArray(data)) {
          setRecords(data)
          setTotal(data.length)
          return
        }
        setTotal(data.total)
        setRecords(data.records ?? [])
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setRecords([])
        setTotal(0)
        const failed = readApiError(err, "加载失败")
        message(failed.type, failed.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [paged, current, size, input, request, message, reloadKey, refresh])

  useEffect(() => {
    const el = tableWrapRef.current
    if (!el) return

    const updateScrollY = () => {
      const thead = el.querySelector('.ant-table-thead') as HTMLElement | null
      const pager = el.querySelector('.ant-table-pagination') as HTMLElement | null
      const style = getComputedStyle(el)
      const padY = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0)
      const headerH = thead?.offsetHeight ?? 39
      let pageH = 0
      if (pager) {
        const pageStyle = getComputedStyle(pager)
        pageH =
          pager.offsetHeight +
          (parseFloat(pageStyle.marginTop) || 0) +
          (parseFloat(pageStyle.marginBottom) || 0)
      }
      const next = Math.floor(el.clientHeight - padY - headerH - pageH)
      setScrollY(next > 80 ? next : 80)
    }

    const ro = new ResizeObserver(() => {
      requestAnimationFrame(updateScrollY)
    })
    ro.observe(el)
    requestAnimationFrame(updateScrollY)
    return () => ro.disconnect()
  }, [records.length, selectedRowKeys.length, tableSize, loading, paged])

  const onCleanSelected = () => {
    setSelectedRowKeys([])
  }

  const mergedColumns: TableColumnsType<T> = useMemo(
    () => [
      {
        title: "序号",
        key: 'index',
        width: 48,
        render: (_value, _record, index) => index + 1,
      },
      ...(columns ?? []),
    ],
    [columns],
  )

  const visibleColumns = useMemo(
    () => mergedColumns.filter((col) => !hiddenKeys.includes(columnKey(col))),
    [hiddenKeys, mergedColumns],
  )

  const scrollX = visibleColumns.every((col) => typeof col.width === 'number')
    ? visibleColumns.reduce((sum, col) => sum + (col.width as number), 0)
    : undefined

  const settingItems = mergedColumns
    .filter((col) => {
      const key = columnKey(col)
      return key !== 'index' && key !== 'operations'
    })
    .map((col) => {
      const key = columnKey(col)
      const label = typeof col.title === 'string' ? col.title : key
      const checked = !hiddenKeys.includes(key)
      return {
        key,
        label: (
          <Checkbox
            checked={checked}
            onClick={(event) => event.stopPropagation()}
            onChange={(event) => {
              setHiddenKeys((keys) => (event.target.checked ? keys.filter((item) => item !== key) : [...keys, key]))
            }}
          >
            {label}
          </Checkbox>
        ),
      }
    })

  const showSelectionBar = rowSelection && selectedRowKeys.length > 0
  const batchActionNodes = showSelectionBar && batchActions
    ? batchActions({ selectedRowKeys, onCleanSelected })
    : null

  const tools = (
    <Space size={8} wrap>
      {renderFilters && showSelectionBar && (
        <Button type="text" onClick={onCleanSelected} aria-label="取消选择">
          已选 {selectedRowKeys.length} 项 · 取消选择
        </Button>
      )}
      {renderFilters && batchActionNodes}
      {actions}
      <Tooltip title={"刷新"}>
        <Button type="text" aria-label="刷新" icon={<ReloadOutlined />} onClick={() => setReloadKey((key) => key + 1)} />
      </Tooltip>
      <Dropdown trigger={['click']} menu={{ items: settingItems }}>
        <Tooltip title={"列设置"}>
          <Button type="text" aria-label="列设置" icon={<SettingOutlined />} />
        </Tooltip>
      </Dropdown>
    </Space>
  )

  return (
    <div className={`app-list app-stack flex h-full min-h-0 flex-1 flex-col overflow-hidden${!renderFilters && batchActionNodes != null ? ' pb-14' : ''}`}>
      <Card
        className="flex h-full min-h-0 flex-1 flex-col overflow-hidden"
        classNames={{ body: 'flex min-h-0 flex-1 flex-col overflow-hidden p-0' }}
      >
        {renderFilters ? renderFilters(tools) : (
          <div
            className="app-table-tools app-block-title flex shrink-0 items-center justify-between"
            style={{ padding: 'var(--app-gap, 16px)' }}
          >
            <div>{title}</div>
            {tools}
          </div>
        )}
        {!renderFilters && showSelectionBar ? (
          <div className="shrink-0" style={{ paddingInline: 'var(--app-gap, 16px)', paddingTop: 'var(--app-gap, 16px)' }}>
            <Alert
              type="info"
              showIcon
              title={
                <>
                  {"已选择"} <a>{selectedRowKeys.length}</a> {"项"}
                </>
              }
              action={<a onClick={onCleanSelected}>{"取消选择"}</a>}
            />
          </div>
        ) : null}
        <div
          ref={tableWrapRef}
          className="app-table-wrap min-h-0 flex-1 overflow-hidden"
          style={{ padding: 'var(--app-gap, 16px)' }}
        >
          <Table<T>
            {...tableProps}
            rowKey={rowKey}
            size={tableSize}
            columns={visibleColumns}
            dataSource={records}
            loading={loading}
            rowSelection={rowSelection && {
              ...rowSelection,
              preserveSelectedRowKeys: true,
              selectedRowKeys,
              onChange: setSelectedRowKeys,
            }}
            scroll={{
              ...scroll,
              x: scroll?.x ?? scrollX ?? 1050,
              y: scroll?.y ?? scrollY,
            }}
            pagination={
              paged
                ? {
                    current,
                    pageSize: size,
                    total,
                    size: 'small',
                    showSizeChanger: true,
                    showQuickJumper: true,
                    pageSizeOptions: [10, 20, 50, 100],
                    showTotal: (count, range) =>
                      `第 ${range[0]}-${range[1]} 条/总共 ${count} 条`,
                    className: '!my-4',
                  }
                : false
            }
            onChange={(next) => {
              if (!paged) return
              setCurrent(next.current ?? 1)
              setSize(next.pageSize ?? defaultSize)
            }}
          />
        </div>
      </Card>
      {!renderFilters && batchActionNodes != null ? (
        <div
          className="fixed right-0 bottom-0 z-[99] flex h-14 items-center justify-between"
          style={{
            left: 'var(--rail-width)',
            paddingInline: 'var(--app-gap, 16px)',
            background: token.colorBgElevated,
            borderTop: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <div>
            {"已选择"} <a className="font-semibold">{selectedRowKeys.length}</a>{' '}
            {"项"}
          </div>
          <Space size={8}>{batchActionNodes}</Space>
        </div>
      ) : null}
    </div>
  )
}
