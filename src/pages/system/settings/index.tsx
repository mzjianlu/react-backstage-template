import { Card, Menu } from 'antd'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { NotFound } from '@/pages/error'
import { accountMenus } from './menu'

export default function SettingsPage() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const current = accountMenus.find((item) => pathname.endsWith(`/${item.path}`))
  const isIndex = pathname === '/system/settings' || pathname === '/system/settings/'
  if (!current && !isIndex) {
    return <NotFound />
  }

  return (
    <div
      className="flex h-full min-h-0 flex-col md:flex-row"
      style={{ gap: 'var(--app-gap, 16px)' }}
    >
      <nav className="app-settings-nav w-full shrink-0 md:h-full md:w-48">
        <Menu
          mode="inline"
          selectedKeys={current ? [current.path] : []}
          items={accountMenus.map((item) => ({ key: item.path, label: item.label }))}
          className="h-full border-e-0"
          onClick={({ key }) => {
            if (key !== current?.path) navigate(key)
          }}
        />
      </nav>
      <Card
        className="min-h-0 min-w-0 flex-1 overflow-hidden"
        classNames={{ body: 'h-full overflow-auto' }}
        styles={{ body: { padding: '16px 24px' } }}
      >
        <Outlet />
      </Card>
    </div>
  )
}
