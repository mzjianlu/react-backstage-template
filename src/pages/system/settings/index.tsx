import { ConfigProvider, Menu, theme as antdTheme } from 'antd'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { NotFound } from '@/pages/error'
import { accountMenus } from './menu'

export default function SettingsPage() {
  const { token } = antdTheme.useToken()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const current = accountMenus.find((item) => pathname.endsWith(`/${item.path}`))
  const isIndex = pathname === '/system/settings' || pathname === '/system/settings/'
  if (!current && !isIndex) {
    return <NotFound />
  }

  return (
    <div
      className="app-surface flex h-full min-h-0 flex-col overflow-hidden md:flex-row"
      style={{ background: token.colorBgContainer, borderRadius: 'var(--app-radius, 2px)' }}
    >
      <div
        className="w-full shrink-0 border-b md:w-56 md:border-e md:border-b-0"
        style={{ borderColor: token.colorBorderSecondary }}
      >
        <ConfigProvider theme={{ components: { Menu: { itemMarginInline: 0 } } }}>
          <Menu
            mode="inline"
            selectedKeys={current ? [current.path] : []}
            items={accountMenus.map((item) => ({ key: item.path, label: item.label }))}
            className="border-e-0"
            onClick={({ key }) => {
              if (key !== current?.path) navigate(key)
            }}
          />
        </ConfigProvider>
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto" style={{ padding: 'var(--app-gap, 16px)' }}>
        <Outlet />
      </div>
    </div>
  )
}
