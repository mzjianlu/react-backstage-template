import { del, get, post, put } from '@/utils/request'
import type { Page, PageRequest } from '@/types/http'
import type { Option } from '@/types/base'
import type {
  UserPageQuery,
  UserCreateRequest,
  UserDeleteRequest,
  UserBulkDeleteRequest,
  UserPasswordRequest,
  UserProfileRequest,
  UserUpdateRequest,
  UserDisableRequest,
  UserEnableRequest,
  User,
} from '@/types/user'

/** 获取用户分页。 */
export function getUserPage(data: PageRequest<UserPageQuery>) {
  return post<Page<User>>('/user/page', data)
}

/** 获取当前用户及下级中启用用户的选择器列表。 */
export function getUserSelector() {
  return get<Option[]>('/user/selector')
}

/** 创建用户。 */
export function createUser(data: UserCreateRequest) {
  return post<User>('/user', data)
}

/** 按主键删除单个用户。 */
export function deleteUser(data: UserDeleteRequest) {
  return del<null>('/user', data)
}

/** 按主键列表批量删除用户。 */
export function bulkDeleteUser(data: UserBulkDeleteRequest) {
  return del<null>('/user/bulk', data)
}

/** 更新用户。 */
export function updateUser(data: UserUpdateRequest) {
  return put<User>('/user', data)
}

/** 禁用用户。 */
export function disableUser(data: UserDisableRequest) {
  return post<null>('/user/disable', data)
}

/** 启用用户。 */
export function enableUser(data: UserEnableRequest) {
  return post<null>('/user/enable', data)
}

/** 获取当前登录用户。 */
export function getCurrentUser() {
  return get<User>('/user/current')
}

/** 更新当前用户基本信息。 */
export function updateProfile(data: UserProfileRequest) {
  return put<User>('/user/profile', data)
}

/** 修改当前用户密码。 */
export function updatePassword(data: UserPasswordRequest) {
  return put<null>('/user/password', data)
}
