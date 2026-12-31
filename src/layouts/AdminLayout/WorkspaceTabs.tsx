import { AppstoreOutlined, CloseOutlined } from '@ant-design/icons'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import type { WorkspaceTab } from './useWorkspaceTabs'

interface WorkspaceTabsProps {
  tabs: WorkspaceTab[]
  activeKey?: string
  onClose: (index: number) => void
}

export default function WorkspaceTabs({ tabs, activeKey, onClose }: WorkspaceTabsProps) {
  const active = useRef<HTMLDivElement>(null)

  useEffect(() => {
    active.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [activeKey])

  return (
    <nav className="app-tabs" aria-label="已打开页面">
      {tabs.map(({ key, path, name, pinned }, index) => (
        <div key={key} ref={key === activeKey ? active : null} className="app-tab">
          <Link to={path} aria-current={key === activeKey ? 'page' : undefined}>
            {pinned && <AppstoreOutlined />}
            {name}
          </Link>
          {!pinned && tabs.length > 1 && (
            <button type="button" aria-label={`关闭${name}标签`} onClick={() => onClose(index)}>
              <CloseOutlined />
            </button>
          )}
        </div>
      ))}
    </nav>
  )
}
