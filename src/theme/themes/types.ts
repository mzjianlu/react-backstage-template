import type { ThemeConfig } from 'antd'
import type { ComponentType } from 'react'

export type ThemeMode = 'light' | 'dark'

export type DecorationSlotName = 'background' | 'header' | 'sidebar' | 'page-corner' | 'floating' | 'action'

export type DecorationProps = {
  motion: boolean
}

export interface ThemeDefinition {
  id: string
  name: string
  description: string
  version: string
  preview: string
  accent?: (mode: ThemeMode) => string
  antdTheme: (mode: ThemeMode, accent?: string) => ThemeConfig
  cssVariables: (mode: ThemeMode) => Record<string, string>
  decorations?: Partial<Record<DecorationSlotName, ComponentType<DecorationProps>>>
  stylesheet?: string
  metadata?: {
    tags?: string[]
    author?: string
  }
}

/** 注册表里的轻量条目。load 才拉取主题包。 */
export interface ThemeModule {
  id: string
  name: string
  description: string
  version: string
  preview: string
  load: () => Promise<ThemeDefinition>
}
