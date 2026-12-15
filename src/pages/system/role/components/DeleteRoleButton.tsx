import { App, Button } from 'antd'
import { Permission } from '@/components/Permission'
import { isAdminRole } from '@/utils/admin'
import type { Role } from '@/types/role'
import { bulkDeleteRole, deleteRole } from '@/services/role'

/** 行操作：删除单个角色。 */
export function RoleDeleteOperation({ role, onDeleted }: { role: Role; onDeleted: () => void }) {
  const { message, modal } = App.useApp()

  return (
    <Permission code="role:delete">
      <Button
        type="link"
        danger
        className="p-0"
        disabled={isAdminRole(role.code)}
        onClick={() => {
          modal.confirm({
            title: "删除角色",
            content: `确定删除角色「${role.name}」吗？`,
            okButtonProps: { danger: true },
            onOk: async () => {
              try {
                await deleteRole({ id: role.id })
                message.success("删除成功")
                onDeleted()
              } catch (err) {
                message.error(err instanceof Error ? err.message : "删除角色失败")
                throw err
              }
            },
          })
        }}
      >
        {"删除"}
      </Button>
    </Permission>
  )
}

/** 多选：批量删除角色，走 /role/bulk。 */
export function RoleBatchDelete({ ids, onDeleted }: { ids: string[]; onDeleted: () => void }) {
  const { message, modal } = App.useApp()

  return (
    <Permission code="role:delete">
      <Button
        danger
        onClick={() => {
          modal.confirm({
            title: "批量删除",
            content: `确定删除选中的 ${ids.length} 个角色吗？`,
            okButtonProps: { danger: true },
            onOk: async () => {
              try {
                await bulkDeleteRole({ ids })
                message.success("删除成功")
                onDeleted()
              } catch (err) {
                message.error(err instanceof Error ? err.message : "删除角色失败")
                throw err
              }
            },
          })
        }}
      >
        {"批量删除"}
      </Button>
    </Permission>
  )
}
