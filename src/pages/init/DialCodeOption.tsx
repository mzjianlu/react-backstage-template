import type { ReactNode } from 'react'
import type { DialCode } from '@/constants/options'

const flags: Record<number, () => ReactNode> = {
  86: MainlandFlag,
}

function MainlandFlag() {
  return (
    <svg width="18" height="12" viewBox="0 0 30 20" aria-hidden focusable="false" className="shrink-0">
      <rect width="30" height="20" fill="#DE2910" />
      <polygon
        fill="#FFDE00"
        points="6,2.2 7.2,5.6 10.8,5.6 7.9,7.7 9,11.2 6,9.1 3,11.2 4.1,7.7 1.2,5.6 4.8,5.6"
      />
    </svg>
  )
}

export function DialCodeOption({ value, name, label }: DialCode) {
  const Flag = flags[value]
  return (
    <span className="inline-flex items-center gap-1">
      {Flag ? <Flag /> : null}
      <span>{`${name}（${label}）`}</span>
    </span>
  )
}
