import { Button } from 'antd'
import { useThemeStore } from '@/stores'
import { toggleThemeWithTransition } from '@/theme/transition'

/** 太阳 / 月亮图标。深色时显示太阳，浅色时显示月亮。 */
function ThemeIcon() {
  return (
    <svg aria-hidden="true" width="16.5" height="16.5" viewBox="0 0 24 24">
      <mask id="theme-toggle-moon" className="theme-toggle__moon">
        <rect fill="white" x="0" y="0" width="100%" height="100%" />
        <circle cx="40" cy="8" r="11" fill="black" />
      </mask>
      <circle className="theme-toggle__sun" cx="12" cy="12" r="11" mask="url(#theme-toggle-moon)" />
      <g className="theme-toggle__sun-beams">
        <line x1="12" x2="12" y1="1" y2="3" />
        <line x1="12" x2="12" y1="21" y2="23" />
        <line x1="4.22" x2="5.64" y1="4.22" y2="5.64" />
        <line x1="18.36" x2="19.78" y1="18.36" y2="19.78" />
        <line x1="1" x2="3" y1="12" y2="12" />
        <line x1="21" x2="23" y1="12" y2="12" />
        <line x1="4.22" x2="5.64" y1="19.78" y2="18.36" />
        <line x1="18.36" x2="19.78" y1="5.64" y2="4.22" />
      </g>
    </svg>
  )
}

/** 亮暗主题切换。 */
export default function ThemeToggle() {
  const mode = useThemeStore((state) => state.theme)
  const toggle = useThemeStore((state) => state.toggle)
  const dark = mode === 'dark'

  return (
    <Button
      type="text"
      shape="circle"
      aria-label={dark ? "切换到浅色" : "切换到深色"}
      className={`theme-toggle ${dark ? 'is-light' : 'is-dark'}`}
      icon={<ThemeIcon />}
      onClick={(event) => toggleThemeWithTransition(event, toggle)}
    />
  )
}
