import { lazy, type ReactNode } from 'react'
import { Navigate, createBrowserRouter } from 'react-router'
import type { RouteObject } from 'react-router'
import { MenuType, type Menu } from '@/types/menu'
import { useUserStore } from '@/stores'
import UserPage from '@/pages/system/user'
import RolePage from '@/pages/system/role'
import LoginLogPage from '@/pages/log/loginLogs'
import OperationLogPage from '@/pages/log/operationLogs'
import { accountRouteChildren } from '@/pages/system/settings/menu'
import SettingsPage from '@/pages/system/settings'
import { localMenuPaths } from './localMenus'
import ConsolePage from '@/pages/console'
import InitPage from '@/pages/init'
import { allowedMenuPaths } from './menuUtils'
import { Forbidden, NotFound } from '@/pages/error'
import AppGate from './guards/AppGate'
import RequireAuth from './guards/RequireAuth'

const AppLayout = lazy(() => import('@/layouts/AdminLayout'))
const LoginPage = lazy(() => import('@/pages/login'))

const pages: Record<string, ReactNode> = {
  '/console': <ConsolePage />,
  '/system/users': <UserPage />,
  '/system/roles': <RolePage />,
  '/system/settings': <SettingsPage />,
  '/log/loginLogs': <LoginLogPage />,
  '/log/operationLogs': <OperationLogPage />,
}

function MenuPage({
  path,
  title,
  children,
}: {
  path: string
  title: string
  children?: ReactNode
}) {
  const user = useUserStore((state) => state.user)
  const allowed = allowedMenuPaths(user)
  if (allowed && !localMenuPaths.has(path) && !allowed.has(path)) {
    return <Forbidden />
  }
  return children ?? <h2 className="m-0">{title}</h2>
}

function collectMenuRoutes(nodes: Menu[], routes: RouteObject[]) {
  const sorted = [...nodes].sort((a, b) => a.sort - b.sort)
  for (const node of sorted) {
    if (node.type === MenuType.Menu) {
      const route: RouteObject = {
        path: node.path.replace(/^\//, ''),
        element: (
          <MenuPage path={node.path} title={node.name}>
            {pages[node.path]}
          </MenuPage>
        ),
      }
      if (node.path === '/system/settings') {
        route.children = accountRouteChildren()
      }
      routes.push(route)
    }
    if (node.children?.length) {
      collectMenuRoutes(node.children, routes)
    }
  }
}

/** 用后端菜单树生成路由。只有类型为「菜单」的节点会成为页面。 */
export function buildRouter(menus: Menu[]) {
  const children: RouteObject[] = [
    { index: true, element: <Navigate to="/console" replace /> },
  ]
  collectMenuRoutes(menus, children)
  children.push({ path: '*', element: <NotFound /> })

  return createBrowserRouter([
    {
      element: <AppGate />,
      children: [
        {
          path: '/init',
          element: <InitPage />,
        },
        {
          path: '/login',
          element: <LoginPage />,
        },
        {
          path: '/',
          element: <RequireAuth />,
          children: [
            {
              element: <AppLayout />,
              children,
            },
          ],
        },
      ],
    },
  ])
}

/** 用同一份菜单树生成侧栏数据，按钮类型不进入菜单。 */
export function buildMenu(menus: Menu[]): Menu[] {
  return [...menus]
    .filter((node) => node.type !== MenuType.Button)
    .sort((a, b) => a.sort - b.sort)
    .map((node) =>
      node.children?.length ? { ...node, children: buildMenu(node.children) } : node,
    )
}
