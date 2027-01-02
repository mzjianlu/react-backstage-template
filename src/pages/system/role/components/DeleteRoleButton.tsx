import { App, Button } from 'antd'
import { Permission } from '@/components/Permission'
import { Founder } from '@/constants/enums'
import { useMessage } from '@/hooks/useMessage'
import type { Role } from '@/types/role'
import { bulkDeleteRole, deleteRole } from '@/services/role'
import { readApiError } from '@/types/http'

/** 行操作：删除单个角色。 */
export function RoleDeleteOperation({ role, onDeleted }: { role: Role; onDeleted: () => void }) {
  const { modal } = App.useApp()
  const message = useMessage()

  return (
    <Permission code="role:delete">
      <Button
        type="link"
        danger
        className="p-0"
        disabled={role.builtin === Founder.Yes}
        onClick={() => {
          modal.confirm({
            title: "删除角色",
            content: `确定删除角色「${role.name}」吗？`,
            okButtonProps: { danger: true },
            onOk: async () => {
              try {
                const payload = await deleteRole({ id: role.id })
                message(payload.type, payload.message)
                onDeleted()
              } catch (err) {
                const failed = readApiError(err, "删除角色失败")
                message(failed.type, failed.message)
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
  const { modal } = App.useApp()
  const message = useMessage()

  return (
    <Permission code="role:delete">
      <Button
        type="link"
        danger
        className="h-auto p-0"
        onClick={() => {
          modal.confirm({
            title: "批量删除",
            content: `确定删除选中的 ${ids.length} 个角色吗？`,
            okButtonProps: { danger: true },
            onOk: async () => {
              try {
                const payload = await bulkDeleteRole({ ids })
                message(payload.type, payload.message)
                onDeleted()
              } catch (err) {
                const failed = readApiError(err, "删除角色失败")
                message(failed.type, failed.message)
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
