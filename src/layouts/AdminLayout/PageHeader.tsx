import { Breadcrumb } from 'antd'
import { Link, useLocation } from 'react-router'
import { useUserStore } from '@/stores'
import { accountMenus } from '@/pages/system/settings/menu'
import { MenuType } from '@/types/menu'
import { appMenu } from '@/router'
import { filterMenuByUser, findMenuTrail } from '@/router/menuUtils'

/** 当前页路径。 */
export default function AppPageHeader() {
  const { pathname } = useLocation()
  const user = useUserStore((state) => state.user)
  const trail = findMenuTrail(pathname, filterMenuByUser(appMenu, user))
  const settingsTab = accountMenus.find((item) => pathname.endsWith(`/${item.path}`))

  const items = [
    ...trail.map((node, index) => {
      const last = index === trail.length - 1 && !settingsTab
      const linkable = !last && node.type === MenuType.Menu
      return {
        title: linkable ? <Link to={node.path}>{node.name}</Link> : node.name,
      }
    }),
    ...(settingsTab ? [{ title: settingsTab.label }] : []),
  ]

  if (items.length === 0) return null

  return (
    <div className="app-page-title">
      <Breadcrumb items={items} />
    </div>
  )
}
