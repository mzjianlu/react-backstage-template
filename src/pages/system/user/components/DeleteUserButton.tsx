import { App, Button } from 'antd'
import { Permission } from '@/components/Permission'
import { useUserStore } from '@/stores'
import { bulkDeleteUser, deleteUser } from '@/services/user'
import type { User } from '@/types/user'

/** 行操作：删除单个用户。 */
export function UserDeleteOperation({ user, onDeleted }: { user: User; onDeleted: () => void }) {
  const { message, modal } = App.useApp()
  const currentId = useUserStore((state) => state.user?.id)

  return (
    <Permission code="user:delete">
      <Button
        type="link"
        danger
        className="p-0"
        disabled={user.id === currentId}
        onClick={() => {
          modal.confirm({
            title: "删除用户",
            content: `确定删除用户「${user.nickname}」吗？`,
            okButtonProps: { danger: true },
            onOk: async () => {
              try {
                await deleteUser({ id: user.id })
                message.success("删除成功")
                onDeleted()
              } catch (err) {
                message.error(err instanceof Error ? err.message : "删除用户失败")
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
  const { message, modal } = App.useApp()

  return (
    <Permission code="user:delete">
      <Button
        danger
        onClick={() => {
          modal.confirm({
            title: "批量删除",
            content: `确定删除选中的 ${ids.length} 个用户吗？`,
            okButtonProps: { danger: true },
            onOk: async () => {
              try {
                await bulkDeleteUser({ ids })
                message.success("删除成功")
                onDeleted()
              } catch (err) {
                message.error(err instanceof Error ? err.message : "删除用户失败")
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
