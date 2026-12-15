import { MenuType, type Menu } from '@/types/menu'

/** 前端单独菜单，不写入后端菜单。 */
const consoleMenu: Menu = {
  id: 'console',
  parent_id: '0',
  name: '控制台',
  type: MenuType.Menu,
  path: '/console',
  sort: 0,
}

/** 本地菜单：控制台（不参与权限）。 */
export const localMenus: Menu[] = [consoleMenu]

function collectMenuPaths(nodes: Menu[], out: Set<string>) {
  for (const node of nodes) {
    if (node.type === MenuType.Menu) out.add(node.path)
    if (node.children?.length) collectMenuPaths(node.children, out)
  }
}

/** 本地菜单 path，侧栏与路由鉴权时跳过后端菜单裁剪。 */
export const localMenuPaths = (() => {
  const paths = new Set<string>()
  collectMenuPaths(localMenus, paths)
  return paths
})()
