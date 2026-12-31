import { useLayoutEffect, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { getSettingsItem, settingsPath } from '@/pages/system/settings/menu'
import { appMenu } from '@/router'
import { filterMenuByUser, findMenuTrail } from '@/router/menuUtils'
import { useUserStore, useWorkspaceTabsStore } from '@/stores'
import { MenuType, type Menu } from '@/types/menu'

export interface WorkspaceTab {
  key: string
  path: string
  name: string
  pinned: boolean
}

function resolveTab(path: string, menus: Menu[]): WorkspaceTab | undefined {
  const page = findMenuTrail(path, menus).at(-1)
  if (page?.type !== MenuType.Menu) return
  if (page.path === settingsPath ? !getSettingsItem(path) : page.path !== path) return
  return { key: page.path, path, name: page.name, pinned: page.path === '/console' }
}

function restoreTabs(saved: unknown, menus: Menu[]) {
  const tabs = new Map<string, WorkspaceTab>()
  const home = resolveTab('/console', menus)
  if (home) tabs.set(home.key, home)
  if (Array.isArray(saved)) {
    for (const path of saved) {
      if (typeof path !== 'string') continue
      const tab = resolveTab(path, menus)
      if (tab) tabs.set(tab.key, tab)
    }
  }
  return tabs
}

/** 菜单路径决定标签身份，子页路径决定再次打开时的落点。 */
export function useWorkspaceTabs(ready: boolean) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const user = useUserStore(state => state.user)
  const userId = ready ? user?.id : undefined
  const menus = useMemo(() => filterMenuByUser(appMenu, user), [user])
  const saved = useWorkspaceTabsStore(state => userId ? state.pathsByUser?.[userId] : undefined)
  const save = useWorkspaceTabsStore(state => state.save)
  const activeKey = resolveTab(pathname, menus)?.key
  const item = getSettingsItem(pathname)
  const visitPath = item ? `${settingsPath}/${item.path}` : pathname

  // 只在导航或菜单变化时登记，关闭标签时不把尚未切走的路由加回来。
  useLayoutEffect(() => {
    if (!userId) return
    const previous = useWorkspaceTabsStore.getState().pathsByUser?.[userId]
    const opened = restoreTabs(previous, menus)
    const current = resolveTab(pathname, menus)
    if (current) opened.set(current.key, current)
    const next = Array.from(opened.values(), tab => tab.path)
    if (!Array.isArray(previous) || previous.length !== next.length || next.some((path, i) => path !== previous[i])) {
      save(userId, next)
    }
  }, [menus, pathname, save, userId])

  const tabs = useMemo(() => Array.from(restoreTabs(saved, menus).values()), [menus, saved])
  const paths = new Map(tabs.map(tab => [tab.key, tab.path]))

  function close(index: number) {
    const tab = tabs[index]
    if (!userId || !tab || tab.pinned || tabs.length < 2) return
    if (tab.key === activeKey) navigate((tabs[index + 1] ?? tabs[index - 1]).path)
    save(userId, tabs.filter(item => item.key !== tab.key).map(item => item.path))
  }

  return { paths, tabs, activeKey, close, visitPath: activeKey ? visitPath : undefined }
}
