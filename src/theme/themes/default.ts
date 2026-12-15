import { theme as antdTheme } from 'antd'
import { themeSeed } from './tokens'
import { proMaxDarkMenu, proMaxDarkToken } from './dark'
import type { ThemeDefinition, ThemeMode } from './types'

const preview =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="96"><rect width="320" height="96" fill="#f5f5f5"/><rect x="16" y="28" width="72" height="40" rx="6" fill="#1677ff"/></svg>',
  )

/** 极简后台。小圆角、无阴影，不含装饰。 */
export const defaultTheme: ThemeDefinition = {
  id: 'default',
  name: '默认',
  description: '极简配色，小圆角，不含装饰。',
  version: '1.0.0',
  preview,
  metadata: { tags: ['system'], author: 'system' },
  antdTheme(mode: ThemeMode) {
    return {
      algorithm: mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: mode === 'dark' ? { ...themeSeed, ...proMaxDarkToken } : themeSeed,
      components: {
        Form: { itemMarginBottom: 16 },
        Menu: {
          itemBorderRadius: 2,
          itemMarginInline: 8,
          itemMarginBlock: 0,
          itemHeight: 40,
          ...(mode === 'dark' ? proMaxDarkMenu?.Menu : {}),
        },
      },
    }
  },
  cssVariables(mode) {
    return {
      '--app-accent': mode === 'dark' ? '#1668dc' : '#1677ff',
      '--app-radius': '2px',
      '--app-gap': '16px',
      '--app-page-padding': '16px',
    }
  },
}
