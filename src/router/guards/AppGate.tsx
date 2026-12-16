import { Spin } from 'antd'
import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { Founder } from '@/constants/enums'
import { useInitStore, useTokenStore } from '@/stores'
import { ServerError } from '@/pages/error'

/** 先确认是否已有创始人，再进入初始化页或后续页面。 */
export default function AppGate() {
  const location = useLocation()
  const status = useInitStore((state) => state.status)
  const founder = useInitStore((state) => state.founder)
  const load = useInitStore((state) => state.load)
  const token = useTokenStore((state) => state.token)

  useEffect(() => {
    void load()
  }, [load])

  if (status === 'idle' || status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spin />
      </div>
    )
  }
  if (status === 'error') {
    return <ServerError onRetry={() => void load()} />
  }

  const onInit = location.pathname === '/init'
  const initialized = founder === Founder.Yes
  if (!initialized && !onInit) {
    return <Navigate to="/init" replace />
  }
  if (initialized && onInit) {
    return <Navigate to={token ? '/' : '/login'} replace />
  }
  return <Outlet />
}
