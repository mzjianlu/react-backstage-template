import { Tooltip } from 'antd'
import { useState, type ReactNode } from 'react'

function textOrEmpty(children: ReactNode, empty: ReactNode) {
  if (children == null || children === '' || children === false) return empty
  return children
}

/** 省略文本。内容可空，空值默认显示 -，可用 empty 替换。溢出时用 Tooltip 显示全文。 */
export function EllipsisTooltip({ children, empty = '-' }: { children?: ReactNode; empty?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const text = textOrEmpty(children, empty)

  return (
    <Tooltip placement="topLeft" title={text} open={open}>
      <span
        className="block truncate"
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
  )
}
