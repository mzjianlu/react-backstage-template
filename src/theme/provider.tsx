import { Button, Spin } from 'antd'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useThemeStore } from '@/stores'
import { type ThemePreference, defaultPreference, readThemePreference, writeThemePreference } from './preference'
import { getTheme, listThemes, registerTheme, unregisterTheme } from './registry'
import { applyThemeSurface, releaseThemeSurface } from './surface'
import { normalizeAccent } from './accents'
import type { ThemeDefinition, ThemeMode, ThemeModule } from './themes'

type ThemeContextValue = {
  themes: ThemeModule[]
  current: ThemeDefinition
  loadingId: string | null
  error: string | null
  decorations: boolean
  /** 用户保存的动画开关。系统减少动态效果时，装饰仍会静止。 */
  motion: boolean
  animations: boolean
  switchTheme: (id: string) => Promise<boolean>
  resetTheme: () => Promise<boolean>
  setDecorations: (enabled: boolean) => void
  setMotion: (enabled: boolean) => void
  accent: string
  setAccent: (accent: string) => void
  register: (theme: ThemeModule) => void
  unregister: (id: string) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useThemeStore((state) => state.theme)
  const modeRef = useRef<ThemeMode>(mode)
  modeRef.current = mode
  const currentRef = useRef<ThemeDefinition | null>(null)
  const requestRef = useRef<symbol | null>(null)
  const [preference, setPreference] = useState<ThemePreference>(readThemePreference)
  const [current, setCurrent] = useState<ThemeDefinition | null>(null)
  const [themes, setThemes] = useState<ThemeModule[]>(() => listThemes())
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)

  const override = current && preference.accents?.[current.id]
  const accent = current?.accent
    ? override ? normalizeAccent(override) : current.accent(mode)
    : preference.accent

  const commit = useCallback((definition: ThemeDefinition) => {
    applyThemeSurface(definition, modeRef.current)
    currentRef.current = definition
    setCurrent(definition)
  }, [])

  const switchTheme = useCallback(
    async (id: string) => {
      const request = Symbol(id)
      requestRef.current = request
      const target = getTheme(id) ?? getTheme(defaultPreference.themeId)
      if (!target) return false
      setLoadingId(target.id)
      setError(null)
      try {
        const definition = await target.load()
        if (requestRef.current !== request) return false
        if (definition.id !== target.id) throw new Error('theme mismatch')
        commit(definition)
        setPreference((prev) => {
          const next = { ...prev, themeId: definition.id }
          writeThemePreference(next)
          return next
        })
        return true
      } catch {
        if (requestRef.current !== request) return false
        setError(currentRef.current ? '主题加载失败，已保持当前主题' : '主题加载失败')
        return false
      } finally {
        if (requestRef.current === request) setLoadingId(null)
      }
    },
    [commit],
  )

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduceMotion(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    let cancelled = false
    const previousBackground = document.documentElement.style.backgroundColor
    const saved = getTheme(preference.themeId) ? preference.themeId : defaultPreference.themeId
    void switchTheme(saved).finally(() => {
      if (!cancelled) setReady(true)
    })
    return () => {
      cancelled = true
      requestRef.current = null
      releaseThemeSurface()
      document.documentElement.style.backgroundColor = previousBackground
    }
    // 只在进入应用时恢复上次选择。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!ready || !current) return
    applyThemeSurface(current, mode)
    document.documentElement.style.setProperty('--app-accent', accent)
  }, [current, mode, ready, accent])

  const setDecorations = useCallback((enabled: boolean) => {
    setPreference((prev) => {
      const next = { ...prev, decorations: enabled }
      writeThemePreference(next)
      return next
    })
  }, [])

  const setMotion = useCallback((enabled: boolean) => {
    setPreference((prev) => {
      const next = { ...prev, motion: enabled }
      writeThemePreference(next)
      return next
    })
  }, [])

  const setAccent = useCallback((accent: string) => {
    const nextAccent = normalizeAccent(accent)
    setPreference((prev) => {
      const next = current?.accent
        ? { ...prev, accents: { ...prev.accents, [current.id]: accent === current.accent(mode) ? '' : nextAccent } }
        : { ...prev, accent: nextAccent }
      writeThemePreference(next)
      return next
    })
  }, [current, mode])

  const register = useCallback((theme: ThemeModule) => {
    registerTheme(theme)
    setThemes(listThemes())
  }, [])

  const unregister = useCallback(
    (id: string) => {
      if (!unregisterTheme(id)) return
      setThemes(listThemes())
      if (currentRef.current?.id === id) void switchTheme(defaultPreference.themeId)
    },
    [switchTheme],
  )

  const value = useMemo<ThemeContextValue | null>(
    () => current && ({
      themes,
      current,
      loadingId,
      error,
      decorations: preference.decorations,
      motion: preference.motion,
      animations: preference.motion && !reduceMotion,
      switchTheme,
      resetTheme: () => switchTheme(defaultPreference.themeId),
      setDecorations,
      setMotion,
      accent,
      setAccent,
      register,
      unregister,
    }),
    [
      themes,
      current,
      loadingId,
      error,
      preference.decorations,
      preference.motion,
      accent,
      reduceMotion,
      switchTheme,
      setDecorations,
      setMotion,
      setAccent,
      register,
      unregister,
    ],
  )

  if (!ready || !value) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        {error ? (
          <Button onClick={() => void switchTheme(defaultPreference.themeId)}>主题加载失败，点击重试</Button>
        ) : <Spin />}
      </div>
    )
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme 必须在 ThemeProvider 内使用')
  return value
}
