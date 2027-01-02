import { get } from '@/utils/request'
import type { Menu } from '@/types/menu'

/** 获取当前用户可分配的菜单树。 */
export function getMenuTree() {
  return get<Menu[]>('/menu/tree')
}
