/** 内置超级管理员角色编码，来自环境变量。 */
const adminRoleCode = import.meta.env.VITE_ADMIN_ROLE_CODE

/** 是否为内置超级管理员角色编码。 */
export function isAdminRole(code?: string | null) {
  return !!code && code === adminRoleCode
}
