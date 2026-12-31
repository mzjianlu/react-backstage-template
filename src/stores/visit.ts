import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** 最近访问与最近搜索保留的条数。 */
const keep = 5

export interface RecentVisit {
  path: string
  at: number
}

export interface RecentQuery {
  query: string
  at: number
}

interface VisitState {
  visits: RecentVisit[]
  queries: RecentQuery[]
  addVisit: (path: string) => void
  addQuery: (query: string) => void
  clearQueries: () => void
}

export const useVisitStore = create<VisitState>()(
  persist(
    (set) => ({
      visits: [],
      queries: [],
      addVisit: (path) => {
        // 首页和工作台是默认落地页，不计入最近访问。
        if (path === '/' || path === '/console') return
        set((state) => ({
          visits: [
            { path, at: Date.now() },
            ...state.visits.filter((item) => item.path !== path),
          ].slice(0, keep),
        }))
      },
      addQuery: (query) => {
        const text = query.trim()
        if (!text) return
        set((state) => ({
          queries: [
            { query: text, at: Date.now() },
            ...state.queries.filter((item) => item.query !== text),
          ].slice(0, keep),
        }))
      },
      clearQueries: () => set({ queries: [] }),
    }),
    { name: 'visit' },
  ),
)
