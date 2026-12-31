import { Link, Outlet, useLocation } from 'react-router'
import { NotFound } from '@/pages/error'
import { accountMenus, getSettingsItem } from './menu'

export default function SettingsPage() {
  const { pathname } = useLocation()
  const current = getSettingsItem(pathname)
  if (!current) {
    return <NotFound />
  }

  return (
    <div className="app-surface app-settings flex h-full min-h-0 flex-col overflow-hidden md:flex-row">
      <nav aria-label="设置分类" className="app-settings-nav flex shrink-0 gap-1 overflow-auto p-3 md:w-44 md:flex-col">
        {accountMenus.map(({ path, label }) => (
          <Link
            key={path}
            to={path === current.path ? pathname : path}
            aria-current={path === current.path ? 'page' : undefined}
            className="flex h-9 shrink-0 items-center gap-2.5 px-3"
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto p-4 md:p-8">
        <Outlet />
      </div>
    </div>
  )
}
