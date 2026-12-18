import type { ReactNode } from 'react'

/** 空值占位，与缩略文本一致。 */
export const emptyMark = '——'

export function textOrEmpty(children: ReactNode, empty: ReactNode = emptyMark) {
  if (children == null || children === '' || children === false) return empty
  return children
}

/** 空字符串显示横线。默认 ——，可用 empty 替换。 */
export function EmptyText({ children, empty = emptyMark }: { children?: ReactNode; empty?: ReactNode }) {
  return textOrEmpty(children, empty)
}
