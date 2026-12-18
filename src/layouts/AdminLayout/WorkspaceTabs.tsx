import { CloseOutlined } from '@ant-design/icons'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { accountMenus } from '@/pages/system/settings/menu'
import { appMenu } from '@/router'
import { filterMenuByUser, findMenuTrail } from '@/router/menuUtils'
import { useUserStore } from '@/stores'

export default function WorkspaceTabs() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const user = useUserStore(state => state.user)
  const menus = filterMenuByUser(appMenu, user)
  const [paths, setPaths] = useState([pathname])
  const active = useRef<HTMLDivElement>(null)
  const [previous, setPrevious] = useState(pathname)
  if (previous !== pathname) {
    setPrevious(pathname)
    if (!paths.includes(pathname)) setPaths([...paths, pathname])
  }

  useEffect(() => {
    active.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [pathname])

  const tabs = paths.flatMap(path => {
    const page = findMenuTrail(path, menus).at(-1)
    const tab = accountMenus.find(item => path === '/system/settings/' + item.path)
    return page ? [{ path, name: tab?.label ?? page.name }] : []
  })

  function close(path: string, index: number) {
    if (path === pathname) navigate((tabs[index + 1] ?? tabs[index - 1]).path)
    setPaths(paths.filter(item => item !== path))
  }

  return (
    <nav className="app-tabs" aria-label="已打开页面">
      {tabs.map(({ path, name }, index) => (
        <div key={path} ref={path === pathname ? active : null} className="app-tab">
          <Link to={path} aria-current={path === pathname ? 'page' : undefined}>{name}</Link>
          {tabs.length > 1 && (
            <button type="button" aria-label={`关闭${name}标签`} onClick={() => close(path, index)}>
              <CloseOutlined />
            </button>
          )}
        </div>
      ))}
    </nav>
  )
}
