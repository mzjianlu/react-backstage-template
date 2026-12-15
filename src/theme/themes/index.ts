import { defaultTheme } from './default'
import type { ThemeModule } from './types'

export { defaultTheme }
export type { DecorationProps, DecorationSlotName, ThemeDefinition, ThemeMode, ThemeModule } from './types'

export const builtinThemes: ThemeModule[] = [
  {
    id: defaultTheme.id,
    name: defaultTheme.name,
    description: defaultTheme.description,
    version: defaultTheme.version,
    preview: defaultTheme.preview,
    load: async () => defaultTheme,
  },
]
