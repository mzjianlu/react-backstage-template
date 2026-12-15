import type { TableProps } from 'antd'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeMode } from '@/theme/themes'

export type TableSize = NonNullable<TableProps['size']>

/** 同步到文档。圆形过渡进行中先不改 color-scheme，避免亮切暗时底色先黑一帧。 */
let holdColorScheme = false

export function applyDocumentTheme(mode: ThemeMode) {
  document.documentElement.classList.toggle('dark', mode === 'dark')
  if (!holdColorScheme) {
    document.documentElement.style.colorScheme = mode
  }
}

export function holdDocumentColorScheme(hold: boolean) {
  holdColorScheme = hold
}

export function releaseDocumentColorScheme(mode: ThemeMode) {
  holdColorScheme = false
  document.documentElement.style.colorScheme = mode
}

interface ThemeState {
  theme: ThemeMode
  tableSize: TableSize
  collapsed: boolean
  toggle: () => void
  setCollapsed: (collapsed: boolean) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      tableSize: 'small',
      collapsed: false,
      toggle: () => {
        const theme = get().theme === 'dark' ? 'light' : 'dark'
        applyDocumentTheme(theme)
        set({ theme })
      },
      setCollapsed: (collapsed) => set({ collapsed }),
    }),
    { name: 'theme' },
  ),
)
