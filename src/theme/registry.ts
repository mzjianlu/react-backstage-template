import { defaultPreference } from './preference'
import { builtinThemes, type ThemeModule } from './themes'

const modules = new Map<string, ThemeModule>()

export function registerTheme(theme: ThemeModule) {
  modules.set(theme.id, theme)
}

/** 内置模板主题保留在注册表中，供失败时回退。 */
export function unregisterTheme(id: string) {
  if (id === defaultPreference.themeId) return false
  return modules.delete(id)
}

export function getTheme(id: string) {
  return modules.get(id)
}

export function listThemes() {
  const items = [...modules.values()]
  items.sort((a, b) => {
    if (a.id === defaultPreference.themeId) return -1
    if (b.id === defaultPreference.themeId) return 1
    return a.name.localeCompare(b.name, 'zh-CN')
  })
  return items
}

for (const theme of builtinThemes) registerTheme(theme)
