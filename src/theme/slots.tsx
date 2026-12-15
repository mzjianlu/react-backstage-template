import type { CSSProperties } from 'react'
import { useTheme } from './provider'
import type { DecorationSlotName } from './themes'

/** 主题装饰插槽。没有实现或装饰关闭时不占位。 */
export function DecorationSlot({
  name,
  className,
  style,
}: {
  name: DecorationSlotName
  className?: string
  style?: CSSProperties
}) {
  const { current, decorations, animations } = useTheme()
  const Comp = decorations ? current.decorations?.[name] : undefined
  if (!Comp) return null
  return (
    <div aria-hidden className={`pointer-events-none ${className ?? ''}`} style={style}>
      <Comp motion={animations} />
    </div>
  )
}
