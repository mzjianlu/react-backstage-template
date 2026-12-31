import {
  ControlOutlined,
  DashboardOutlined,
  FileTextOutlined,
  FormOutlined,
  LoginOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Menu } from 'antd'
import type { MenuProps } from 'antd'
import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useThemeStore, useUserStore } from '@/stores'
import { MenuType, type Menu as MenuNode } from '@/types/menu'
import { appMenu } from '@/router'
import { filterMenuByUser } from '@/router/menuUtils'

const icons: Record<string, ReactNode> = {
  '/console': <DashboardOutlined />,
  '/system': <SettingOutlined />,
  '/system/users': <UserOutlined />,
  '/system/roles': <TeamOutlined />,
  '/system/settings': <ControlOutlined />,
  '/log': <FileTextOutlined />,
  '/log/loginLogs': <LoginOutlined />,
  '/log/operationLogs': <FormOutlined />,
}

function toItems(nodes: MenuNode[]): MenuProps['items'] {
  return [...nodes]
    .filter((node) => node.type !== MenuType.Button)
    .sort((a, b) => a.sort - b.sort)
    .map((node) => {
      if (node.type === MenuType.Directory) {
        return {
          key: node.path,
          icon: icons[node.path],
          label: node.name,
          children: toItems(node.children ?? []),
        }
      }
      if (node.type === MenuType.Link) {
        return {
          key: node.path,
          icon: icons[node.path],
          label: (
            <a href={node.path} target="_blank" rel="noreferrer">
              {node.name}
            </a>
          ),
        }
      }
      return {
        key: node.path,
        icon: icons[node.path],
        label: node.name,
      }
    })
}

function menuPaths(nodes: MenuNode[]): string[] {
  return nodes.flatMap((node) => [
    ...(node.type === MenuType.Menu ? [node.path] : []),
    ...(node.children ? menuPaths(node.children) : []),
  ])
}

function visiblePaths(nodes: MenuNode[]) {
  return new Set(menuPaths(nodes))
}

/** 顶层目录 key，用于手风琴：同时只展开一个根菜单。 */
function rootDirectoryKeys(nodes: MenuNode[]): string[] {
  return nodes.filter((node) => node.type === MenuType.Directory).map((node) => node.path)
}

/** 当前路由对应的展开目录链。 */
function openKeysForPath(pathname: string, nodes: MenuNode[]): string[] {
  for (const node of nodes) {
    if (node.path === pathname) return []
    if (!node.children?.length) continue
    if (node.type === MenuType.Directory && pathname.startsWith(`${node.path}/`)) {
      return [node.path, ...openKeysForPath(pathname, node.children)]
    }
    const nested = openKeysForPath(pathname, node.children)
    if (nested.length) return nested
  }
  return []
}

interface SideMenuProps {
  collapsed: boolean
  tabPaths: ReadonlyMap<string, string>
}

export default function SideMenu({ collapsed, tabPaths }: SideMenuProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const user = useUserStore((state) => state.user)
  const theme = useThemeStore((state) => state.theme)
  const menus = filterMenuByUser(appMenu, user)
  const paths = visiblePaths(menus)
  const rootKeys = rootDirectoryKeys(menus)
  const selected =
    [...paths]
      .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
      .sort((a, b) => b.length - a.length)[0] ?? pathname

  const [openKeys, setOpenKeys] = useState<string[]>(() => openKeysForPath(pathname, menus))

  useEffect(() => {
    setOpenKeys(openKeysForPath(pathname, menus))
  }, [pathname, user])

  const onOpenChange: MenuProps['onOpenChange'] = (keys) => {
    const latest = keys.find((key) => !openKeys.includes(key))
    if (latest == null) {
      setOpenKeys(keys)
      return
    }
    // 展开顶层目录时收起其它顶层目录（手风琴）
    if (rootKeys.includes(latest)) {
      setOpenKeys(keys.filter((key) => !rootKeys.includes(key) || key === latest))
      return
    }
    setOpenKeys(keys)
  }

  return (
    <Menu
      mode="inline"
      theme={theme}
      inlineCollapsed={collapsed}
      selectedKeys={[selected]}
      openKeys={collapsed ? undefined : openKeys}
      onOpenChange={onOpenChange}
      items={toItems(menus)}
      className="h-full border-e-0"
      onClick={({ key }) => {
        if (paths.has(key) && key !== pathname && key !== selected) navigate(tabPaths.get(key) ?? key)
      }}
    />
  )
}
