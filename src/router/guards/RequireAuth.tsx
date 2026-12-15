import { Navigate, Outlet } from 'react-router'
import { useTokenStore } from '@/stores'

/** 未登录跳转登录页。 */
export default function RequireAuth() {
  const token = useTokenStore((state) => state.token)
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}
