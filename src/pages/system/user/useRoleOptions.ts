import { useEffect, useState } from 'react'
import { useMessage } from '@/hooks/useMessage'
import { getRoleSelector } from '@/services/role'
import { readApiError } from '@/types/http'
import type { Option } from '@/types/base'

export function useRoleOptions(open = true) {
  const message = useMessage()
  const [roles, setRoles] = useState<Option[]>([])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    getRoleSelector()
      .then((payload) => {
        if (!cancelled) setRoles(payload.data ?? [])
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const failed = readApiError(err, "获取角色选择器失败")
          message(failed.type, failed.message)
        }
      })
    return () => {
      cancelled = true
    }
  }, [message, open])

  return roles
}
