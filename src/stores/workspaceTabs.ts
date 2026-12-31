import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WorkspaceTabsState {
  pathsByUser: Record<string, string[]>
  save: (userId: string, paths: string[]) => void
}

// 仅保存按打开顺序排列的落点，名称和菜单归属由当前用户的菜单重新解析。
export const useWorkspaceTabsStore = create<WorkspaceTabsState>()(
  persist(
    (set) => ({
      pathsByUser: {},
      save: (userId, paths) => set(state => ({
        pathsByUser: { ...state.pathsByUser, [userId]: paths },
      })),
    }),
    { name: 'workspace-tabs' },
  ),
)
