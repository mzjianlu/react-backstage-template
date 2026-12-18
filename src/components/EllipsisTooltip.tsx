import { Tooltip, Typography } from 'antd'
import { useState, type ReactNode } from 'react'
import { emptyMark, textOrEmpty } from '@/components/EmptyText'

function copySource(children: ReactNode) {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  return ''
}

/** 省略文本。内容可空，空值默认显示 ——，可用 empty 替换。溢出时用 Tooltip 显示全文。copyable 为真时显示复制按钮。 */
export function EllipsisTooltip({
  children,
  empty = emptyMark,
  copyable = false,
}: {
  children?: ReactNode
  empty?: ReactNode
  copyable?: boolean
}) {
  const [open, setOpen] = useState(false)
  const text = textOrEmpty(children, empty)
  const source = copySource(children)
  const canCopy = copyable && source !== ''

  return (
    <span className={canCopy ? 'flex min-w-0 items-center gap-1' : 'block min-w-0'}>
      <Tooltip placement="topLeft" title={text} open={open}>
        <span
          className="block min-w-0 truncate"
          onMouseEnter={(event) => {
            const el = event.currentTarget
            const cell = el.closest('td') ?? el
            setOpen(el.scrollWidth - el.clientWidth > 1 || cell.scrollWidth - cell.clientWidth > 1)
          }}
          onMouseLeave={() => setOpen(false)}
        >
          {text}
        </span>
      </Tooltip>
      {canCopy ? <Typography.Text className="shrink-0" copyable={{ text: source }} /> : null}
    </span>
  )
}
