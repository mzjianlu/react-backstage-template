import type { ReactNode } from 'react'
import type { RouteObject } from 'react-router'
import BasicPage from './basic'
import SecurityPage from './security'
import ThemePage from './theme'

export interface AccountMenu {
  path: string
  label: string
  element: ReactNode
}

/** 设置页左侧菜单。新增一项会同时出现在菜单和路由里。 */
export const accountMenus: AccountMenu[] = [
  { path: 'basic', label: '基本信息', element: <BasicPage /> },
  { path: 'security', label: '安全设置', element: <SecurityPage /> },
  { path: 'theme', label: '主题', element: <ThemePage /> },
]

export const settingsPath = '/system/settings'

export function getSettingsItem(pathname: string) {
  const path = pathname.replace(/\/+$/, '')
  if (path === settingsPath) return accountMenus[0]
  return accountMenus.find(item => path === `${settingsPath}/${item.path}`)
}

/** 设置页的子路由。访问 /system/settings 时进入第一项。未知子路径交给页面显示 404。 */
export function accountRouteChildren(): RouteObject[] {
  const first = accountMenus[0]
  return [
    ...(first ? [{ index: true, element: first.element }] : []),
    ...accountMenus.map((item) => ({ path: item.path, element: item.element })),
    { path: '*', element: null },
  ]
}
