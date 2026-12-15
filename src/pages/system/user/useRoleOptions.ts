import { App } from 'antd'
import { useEffect, useState } from 'react'
import { getRoleSelector } from '@/services/role'
import type { Option } from '@/types/base'

export function useRoleOptions(open = true) {
  const { message } = App.useApp()
  const [roles, setRoles] = useState<Option[]>([])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    getRoleSelector()
      .then((data) => {
        if (!cancelled) setRoles(data ?? [])
      })
      .catch((err: unknown) => {
        if (!cancelled) message.error(err instanceof Error ? err.message : "获取角色选择器失败")
      })
    return () => {
      cancelled = true
    }
  }, [message, open])

  return roles
}
