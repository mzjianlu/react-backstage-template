import { App, Button } from 'antd'
import { Permission } from '@/components/Permission'
import { Founder } from '@/constants/enums'
import { useMessage } from '@/hooks/useMessage'
import { bulkDeleteUser, deleteUser } from '@/services/user'
import { readApiError } from '@/types/http'
import type { User } from '@/types/user'

/** 行操作：删除单个用户。 */
export function UserDeleteOperation({ user, onDeleted }: { user: User; onDeleted: () => void }) {
  const { modal } = App.useApp()
  const message = useMessage()

  return (
    <Permission code="user:delete">
      <Button
        type="link"
        danger
        className="p-0"
        disabled={user.founder === Founder.Yes}
        onClick={() => {
          modal.confirm({
            title: "删除用户",
            content: `确定删除用户「${user.nickname}」吗？`,
            okButtonProps: { danger: true },
            onOk: async () => {
              try {
                const payload = await deleteUser({ id: user.id })
                message(payload.type, payload.message)
                onDeleted()
              } catch (err) {
                const failed = readApiError(err, "删除用户失败")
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

/** 多选：批量删除用户，走 /user/bulk。 */
export function UserBatchDelete({ ids, onDeleted }: { ids: string[]; onDeleted: () => void }) {
  const { modal } = App.useApp()
  const message = useMessage()

  return (
    <Permission code="user:delete">
      <Button
        type="link"
        danger
        className="h-auto p-0"
        onClick={() => {
          modal.confirm({
            title: "批量删除",
            content: `确定删除选中的 ${ids.length} 个用户吗？`,
            okButtonProps: { danger: true },
            onOk: async () => {
              try {
                const payload = await bulkDeleteUser({ ids })
                message(payload.type, payload.message)
                onDeleted()
              } catch (err) {
                const failed = readApiError(err, "删除用户失败")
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
