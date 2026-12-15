import type { ReactNode } from 'react'
import { useUserStore } from '@/stores'

/** 无对应权限编码时不渲染子节点。 */
export function Permission({
  code,
  children,
  fallback = null,
}: {
  code: string
  children: ReactNode
  fallback?: ReactNode
}) {
  const codes = useUserStore((state) => state.user?.permission_codes)
  if (!codes?.includes(code)) {
    return fallback
  }
  return children
}
