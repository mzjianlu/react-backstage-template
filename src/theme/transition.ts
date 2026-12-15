import { flushSync } from 'react-dom'
import { holdDocumentColorScheme, releaseDocumentColorScheme } from '@/stores'

/** 从点击位置圆形展开，切换明暗。不支持或用户减少动效时直接切换。 */
export function toggleThemeWithTransition(event: { clientX: number; clientY: number }, apply: () => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const start = document.startViewTransition?.bind(document)
  if (!start || reduced) {
    apply()
    return
  }

  const x = event.clientX
  const y = event.clientY
  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const root = document.documentElement
  root.style.setProperty('--theme-x', `${x}px`)
  root.style.setProperty('--theme-y', `${y}px`)
  root.style.setProperty('--theme-r', `${endRadius}px`)
  holdDocumentColorScheme(true)
  let transition: ViewTransition
  try {
    transition = start(() => {
      flushSync(apply)
    })
  } catch {
    holdDocumentColorScheme(false)
    apply()
    return
  }
  const release = () => {
    releaseDocumentColorScheme(root.classList.contains('dark') ? 'dark' : 'light')
  }
  transition.finished.then(release, release)
}
