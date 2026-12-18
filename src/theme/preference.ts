import { builtinThemeId } from './themes'
import { defaultAccent, normalizeAccent } from './accents'

export interface ThemePreference {
  themeId: string
  decorations: boolean
  motion: boolean
  accent: string
  accents?: Record<string, string>
}

export const themePreferenceKey = 'theme-preference'

export const defaultPreference: ThemePreference = {
  themeId: builtinThemeId,
  decorations: true,
  motion: true,
  accent: defaultAccent,
}

export function readThemePreference(): ThemePreference {
  try {
    const raw = localStorage.getItem(themePreferenceKey)
    if (!raw) return defaultPreference
    const parsed = JSON.parse(raw) as Partial<ThemePreference>
    return {
      themeId: typeof parsed.themeId === 'string' ? parsed.themeId : defaultPreference.themeId,
      decorations: parsed.decorations !== false,
      motion: parsed.motion !== false,
      accent: normalizeAccent(parsed.accent),
      accents: parsed.accents,
    }
  } catch {
    return defaultPreference
  }
}

export function writeThemePreference(preference: ThemePreference) {
  localStorage.setItem(themePreferenceKey, JSON.stringify(preference))
}
