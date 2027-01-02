import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { Button, Layout, Spin, Tooltip, theme as antdTheme } from 'antd'
import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { DecorationSlot } from '@/theme'
import { useThemeStore, useUserStore, useVisitStore } from '@/stores'
import { getCurrentUser } from '@/services/user'
import WorkspaceTabs from './WorkspaceTabs'
import { useWorkspaceTabs } from './useWorkspaceTabs'
import SideMenu from './SideMenu'
import ThemeToggle from './ThemeToggle'
import UserMenu from './UserMenu'

const siderCollapsedWidth = 64

export default function AppLayout() {
  const siderWidth = 192
  const { token } = antdTheme.useToken()
  const setUser = useUserStore((state) => state.setUser)
  const [ready, setReady] = useState(false)
  const mode = useThemeStore((state) => state.theme)
  const savedCollapsed = useThemeStore((state) => state.collapsed)
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  const collapsed = narrow || savedCollapsed

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const update = () => setNarrow(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const setCollapsed = useThemeStore((state) => state.setCollapsed)
  const workspace = useWorkspaceTabs(ready)
  const { visitPath } = workspace
  const addVisit = useVisitStore((state) => state.addVisit)
  const surface = {
    background: token.colorBgContainer,
    borderColor: token.colorBorderSecondary,
    color: token.colorText,
  }

  useEffect(() => {
    if (ready && visitPath) addVisit(visitPath)
  }, [addVisit, ready, visitPath])

  useEffect(() => {
    let cancelled = false
    getCurrentUser()
      .then((payload) => {
        if (!cancelled) setUser(payload.data)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [setUser])

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spin />
      </div>
    )
  }

  return (
    <Layout className="h-screen overflow-hidden" style={{ background: token.colorBgLayout }}>
      <Layout.Sider
        width={siderWidth}
        collapsedWidth={siderCollapsedWidth}
        collapsed={collapsed}
        trigger={null}
        theme={mode}
        className="app-sidebar border-e"
        style={{ background: surface.background, borderColor: surface.borderColor }}
      >
        <div className="flex h-full flex-col">
          <div
            className="app-brand flex h-12 shrink-0 items-center gap-2 overflow-hidden border-b px-4 font-medium"
            style={{ borderColor: surface.borderColor, color: surface.color }}
          >
            <span className="app-brand-mark" aria-hidden="true" />
            {!collapsed && <span className="truncate">模板</span>}
          </div>
          <div className="min-h-0 flex-1 overflow-auto">
            <SideMenu collapsed={collapsed} tabPaths={workspace.paths} />
          </div>
          <DecorationSlot name="sidebar" className="overflow-hidden" />
          <div hidden={narrow} className={`app-fold flex border-t ${collapsed ? 'justify-center' : ''}`} style={{ borderColor: surface.borderColor }}>
            {collapsed ? (
              <Tooltip title="展开" placement="right">
                <Button type="text" icon={<MenuUnfoldOutlined />} onClick={() => setCollapsed(false)} />
              </Tooltip>
            ) : (
              <Button type="text" block icon={<MenuFoldOutlined />} onClick={() => setCollapsed(true)}>
                收起
              </Button>
            )}
          </div>
        </div>
      </Layout.Sider>
      <Layout className="app-workspace min-h-0 min-w-0" style={{ background: token.colorBgLayout }}>
        <Layout.Header
          className="relative flex shrink-0 items-center border-b px-4"
          style={{ ...surface, height: 44, lineHeight: 'normal' }}
        >
          <DecorationSlot name="header" className="absolute inset-y-0 left-4 overflow-hidden" style={{ width: 160 }} />
          <WorkspaceTabs tabs={workspace.tabs} activeKey={workspace.activeKey} onClose={workspace.close} />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <UserMenu />
          </div>
        </Layout.Header>
        <Layout.Content
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
          style={{
            background: token.colorBgLayout,
            paddingInline: 'var(--app-page-padding, 24px)',
          }}
        >
          <div className="relative z-[1] min-h-0 flex-1">
            <DecorationSlot name="page-corner" className="pointer-events-none absolute top-0 right-0 z-10" />
            <DecorationSlot name="action" className="pointer-events-none absolute right-0 bottom-0 z-10" />
            <div className="app-page-scroll absolute inset-0 z-[1] overflow-auto">
              <Outlet />
            </div>
          </div>
        </Layout.Content>
      </Layout>
    </Layout>
  )
}
