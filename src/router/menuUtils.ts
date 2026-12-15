import { localMenuPaths } from './localMenus'
import { MenuType, type Menu } from '@/types/menu'
import type { User } from '@/types/user'

/** 当前用户菜单里的 path。未登录时返回 null，表示先不裁剪。 */
export function allowedMenuPaths(user: User | null): Set<string> | null {
  if (!user) return null
  return new Set((user.menus ?? []).map((item) => item.path))
}

function sorted(nodes: Menu[]) {
  return [...nodes].sort((a, b) => a.sort - b.sort)
}

/** 按登录用户的角色菜单裁剪侧栏。目录在还有可见子项时保留，按钮不进菜单。 */
export function filterMenuByUser(items: Menu[], user: User | null): Menu[] {
  const allowed = allowedMenuPaths(user)

  const walk = (nodes: Menu[]): Menu[] => {
    const result: Menu[] = []
    for (const node of sorted(nodes)) {
      if (node.type === MenuType.Button) continue
      if (node.type === MenuType.Directory) {
        const children = walk(node.children ?? [])
        if (children.length) result.push({ ...node, children })
        continue
      }
      if (localMenuPaths.has(node.path) || !allowed || allowed.has(node.path)) result.push(node)
    }
    return result
  }

  return walk(items)
}

/** 从菜单树找出当前 path 的祖先链（含自身）。子路由回退到已注册的父菜单。 */
export function findMenuTrail(pathname: string, nodes: Menu[]): Menu[] {
  for (const node of sorted(nodes)) {
    if (node.path === pathname) return [node]
    if (node.children?.length) {
      const rest = findMenuTrail(pathname, node.children)
      if (rest.length) return [node, ...rest]
    }
  }
  const parent = pathname.slice(0, pathname.lastIndexOf('/'))
  if (!parent || parent === pathname) return []
  return findMenuTrail(parent, nodes)
}
