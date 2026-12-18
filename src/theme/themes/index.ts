import { tangyuanInfo } from './tangyuanInfo'
import type { ThemeModule } from './types'

export const builtinThemeId = tangyuanInfo.id
export type { DecorationProps, DecorationSlotName, ThemeDefinition, ThemeMode, ThemeModule } from './types'

export const builtinThemes: ThemeModule[] = [
  { ...tangyuanInfo, load: async () => (await import('./tangyuan')).tangyuanTheme },
]
