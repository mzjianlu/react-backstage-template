import { templateInfo } from './templateInfo'
import type { ThemeModule } from './types'

export const builtinThemeId = templateInfo.id
export type { DecorationProps, DecorationSlotName, ThemeDefinition, ThemeMode, ThemeModule } from './types'

export const builtinThemes: ThemeModule[] = [
  { ...templateInfo, load: async () => (await import('./template')).templateTheme },
]
