import { theme } from 'antd'
import type { ThemeDefinition, ThemeMode } from './themes'

const styleId = 'app-theme-style'
let appliedKeys = new Set<string>()

/** 把当前主题的变量、样式和页面底色写到文档上。 */
export function applyThemeSurface(definition: ThemeDefinition, mode: ThemeMode) {
  const next = definition.cssVariables(mode)
  const root = document.documentElement
  for (const key of appliedKeys) {
    if (!(key in next)) root.style.removeProperty(key)
  }
  appliedKeys = new Set()
  for (const [key, value] of Object.entries(next)) {
    root.style.setProperty(key, value)
    appliedKeys.add(key)
  }

  const existing = document.getElementById(styleId)
  if (definition.stylesheet) {
    const style = existing ?? document.createElement('style')
    style.id = styleId
    style.textContent = definition.stylesheet
    if (!existing) document.head.appendChild(style)
  } else {
    existing?.remove()
  }

  root.style.backgroundColor = theme.getDesignToken(definition.antdTheme(mode)).colorBgLayout
}

/** 卸掉主题写入的变量和样式，避免切走后残留。 */
export function releaseThemeSurface() {
  const root = document.documentElement
  for (const key of appliedKeys) root.style.removeProperty(key)
  appliedKeys = new Set()
  document.getElementById(styleId)?.remove()
}
