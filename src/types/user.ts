import type { MenuType } from '@/types/menu'
import type { Status } from '@/constants/enums'

export interface UserPageQuery {
  nickname?: string
  phone?: string
  roles?: string[]
  status?: Status
}

export interface UserCreateRequest {
  phone: string
  nickname: string
  roles?: string[]
}

export interface UserDeleteRequest {
  id: string
}

export interface UserBulkDeleteRequest {
  ids: string[]
}

export interface UserUpdateRequest {
  id: string
  nickname: string
  phone: string
  roles?: string[]
}

export interface UserExtra {
  avatar?: string
}

export interface UserProfileRequest {
  nickname: string
  phone: string
  extra?: UserExtra
}

export interface UserPasswordRequest {
  old_password: string
  new_password: string
  confirm_password: string
}

export interface UserDisableRequest {
  id: string
}

export interface UserEnableRequest {
  id: string
}

export interface UserMenu {
  name: string
  type: MenuType
  path: string
  sort: number
}

/** roles 为角色编码。parent_id 为 0 的是根用户。 */
export interface User {
  id: string
  nickname: string
  phone: string
  extra: UserExtra
  roles: string[]
  role_ids: string[]
  menus: UserMenu[]
  permission_codes: string[]
  status: Status
  parent_id: string
  level: number
  path: string
  created_at: string
}
