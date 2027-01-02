import { FilterOutlined, PlusOutlined, SearchOutlined, UndoOutlined } from '@ant-design/icons'
import { Badge, Button, Checkbox, Form, Input, Popover, Select, Tooltip } from 'antd'
import { useState, type ReactNode } from 'react'
import { SearchForm } from '@/components/SearchForm'
import { useUserOptions } from '@/hooks/useUserOptions'
import type { OperationLogPageQuery } from '@/types/operationLog'

const labels = { owner_id: '操作人' }
type Field = keyof typeof labels
const fields = Object.keys(labels) as Field[]

interface Props {
  autoSearch?: boolean
  tools: ReactNode
  input?: OperationLogPageQuery
  onSearch: (values?: OperationLogPageQuery) => void
}

export function OperationLogFilters({ tools, input, onSearch, autoSearch = false }: Props) {
  const [form] = Form.useForm<OperationLogPageQuery>()
  const [visible, setVisible] = useState(fields)
  const [keyword, setKeyword] = useState('')
  const users = useUserOptions()
  const values = Form.useWatch([], form) as OperationLogPageQuery | undefined
  const dirty = visible.some(key => String(values?.[key] ?? '') !== String(input?.[key] ?? ''))
  const matches = fields.filter(key => labels[key].includes(keyword.trim()))

  function changeVisible(next: Field[]) {
    // 隐藏条件只移除已生效的对应值，保留其余手动查询草稿。
    const removed = visible.filter(key => !next.includes(key))
    setVisible(next)
    if (input && removed.some(key => input[key] != null)) {
      const applied = { ...input }
      for (const key of removed) delete applied[key]
      onSearch(applied)
    }
  }

  const picker = (
    <div className="flex w-52 flex-col gap-2">
      <Input aria-label="搜索筛选项" placeholder="搜索筛选项" prefix={<SearchOutlined />}
        allowClear value={keyword} onChange={event => setKeyword(event.target.value)} />
      {matches.map(key => (
        <Checkbox key={key} checked={visible.includes(key)}
          onChange={event => changeVisible(event.target.checked
            ? [...visible, key] : visible.filter(item => item !== key))}>
          {labels[key]}
        </Checkbox>
      ))}
      {!matches.length && <span>没有匹配的筛选项</span>}
      <div className="flex items-center justify-between">
        已选 {visible.length} 项
        <Button type="link" size="small" onClick={() => changeVisible(fields)}>全选</Button>
        <Button type="link" size="small" onClick={() => changeVisible([])}>清空</Button>
      </div>
    </div>
  )

  function submitSelection() {
    if (autoSearch) form.submit()
  }

  return (
    <SearchForm compactForm={form} title="操作日志" tools={tools} onSearch={onSearch}>
      <FilterOutlined aria-hidden className="mx-1" />
      {visible.includes('owner_id') && (
        <Form.Item name="owner_id" noStyle preserve={false}>
          <Select size="small" aria-label="操作人" placeholder="操作人" allowClear
            showSearch optionFilterProp="label" options={users} onChange={submitSelection} />
        </Form.Item>
      )}
      <Popover trigger="click" placement="bottomLeft" content={picker}
        onOpenChange={open => { if (!open) setKeyword('') }}>
        <Button type="text" icon={<PlusOutlined />}>添加筛选</Button>
      </Popover>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        <Tooltip title="重置">
          <Button type="text" aria-label="重置" icon={<UndoOutlined />}
            onClick={() => {
              form.resetFields()
              onSearch(undefined)
            }} />
        </Tooltip>
        {!autoSearch && (
          <Badge dot={dirty}>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>查询</Button>
          </Badge>
        )}
      </div>
    </SearchForm>
  )
}
