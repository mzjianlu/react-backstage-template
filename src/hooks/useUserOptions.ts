import { useEffect, useState } from 'react'
import { useMessage } from '@/hooks/useMessage'
import { getUserSelector } from '@/services/user'
import { readApiError } from '@/types/http'
import type { Option } from '@/types/base'

export function useUserOptions(open = true) {
  const message = useMessage()
  const [users, setUsers] = useState<Option[]>([])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    getUserSelector()
      .then((payload) => {
        if (!cancelled) setUsers(payload.data ?? [])
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const failed = readApiError(err, "获取用户选择器失败")
          message(failed.type, failed.message)
        }
      })
    return () => {
      cancelled = true
    }
  }, [message, open])

  return users
}
