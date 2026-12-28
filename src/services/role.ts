import { get, del, post, put } from '@/utils/request'
import type { Page, PageRequest } from '@/types/http'
import type { Option } from '@/types/base'
import type {
  Role,
  RolePageQuery,
  RoleDisableRequest,
  RoleEnableRequest,
  RoleCreateRequest,
  RoleDeleteRequest,
  RoleBulkDeleteRequest,
  RoleUpdateRequest,
  RoleMenuRequest,
} from '@/types/role'

/** 获取角色分页。 */
export function getRolePage(data: PageRequest<RolePageQuery>) {
  return post<Page<Role>>('/role/page', data)
}

/** 获取角色选择器列表。 */
export function getRoleSelector() {
  return get<Option[]>('/role/selector')
}

/** 禁用角色。 */
export function disableRole(data: RoleDisableRequest) {
  return post<null>('/role/disable', data)
}

/** 启用角色。 */
export function enableRole(data: RoleEnableRequest) {
  return post<null>('/role/enable', data)
}

/** 创建角色。 */
export function createRole(data: RoleCreateRequest) {
  return post<Role>('/role', data)
}

/** 按主键删除单个角色。 */
export function deleteRole(data: RoleDeleteRequest) {
  return del<null>('/role', data)
}

/** 按主键列表批量删除角色。 */
export function bulkDeleteRole(data: RoleBulkDeleteRequest) {
  return del<null>('/role/bulk', data)
}

/** 更新角色名称和描述。 */
export function updateRole(data: RoleUpdateRequest) {
  return put<null>('/role', data)
}

/** 修改角色菜单。 */
export function updateRoleMenus(data: RoleMenuRequest) {
  return put<null>('/role/menu', data)
}
