import { get } from '@/utils/request'
import type { Menu } from '@/types/menu'

/** 获取启用菜单树。 */
export function getMenuTree() {
  return get<Menu[]>('/menu/tree')
}
