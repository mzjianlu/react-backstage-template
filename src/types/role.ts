import type { Menu } from '@/types/menu'
import type { Founder, Status } from '@/constants/enums'

export interface RolePageQuery {
  name?: string
  code?: string
  owner_id?: string
  status?: Status
}

export interface RoleDisableRequest {
  id: string
}

export interface RoleEnableRequest {
  id: string
}

export interface RoleCreateRequest {
  name: string
  code: string
  description?: string
}

export interface RoleDeleteRequest {
  id: string
}

export interface RoleBulkDeleteRequest {
  ids: string[]
}

export interface RoleUpdateRequest {
  id: string
  name: string
  description?: string
}

export interface RoleMenuRequest {
  id: string
  menu_ids: string[]
}

export interface RoleOwner {
  id: string
  nickname: string
  phone: string
}

export interface Role {
  id: string
  name: string
  code: string
  description: string
  menus: Menu[]
  status: Status
  /** 系统默认。1 为内置角色，不能编辑、改菜单、禁用或删除。 */
  builtin: Founder
  owner_id: string
  owner: RoleOwner
  created_at: string
}
