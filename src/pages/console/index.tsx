import {
  AppstoreOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Button, Card, Input, theme as antdTheme } from 'antd'
import type { InputRef } from 'antd'
import dayjs from 'dayjs'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { accountMenus } from '@/pages/system/settings/menu'
import { appMenu } from '@/router'
import { filterMenuByUser, findMenuTrail } from '@/router/menuUtils'
import { useUserStore, useVisitStore } from '@/stores'
import type { Menu } from '@/types/menu'

const icons: Record<string, ReactNode> = {
  '/console': <AppstoreOutlined />,
  '/system/users': <UserOutlined />,
  '/system/roles': <TeamOutlined />,
}

const settingsIcon = <SettingOutlined />

/** 最近访问条目的标题、所属分组和图标。设置页按子页展示，无法对应页面的路径返回 null。 */
function describe(path: string, menus: Menu[]) {
  const tab = accountMenus.find((item) => path === `/system/settings/${item.path}`)
  if (tab) {
    return { name: tab.label, desc: "设置", icon: settingsIcon }
  }
  const trail = findMenuTrail(path, menus)
  const page = trail.at(-1)
  if (!page) return null
  return {
    name: page.name,
    desc: trail.slice(0, -1).map((node) => node.name).join(' · '),
    icon: icons[path] ?? settingsIcon,
  }
}

function fromNow(at: number) {
  const diff = Date.now() - at
  const now = dayjs()
  const time = dayjs(at)
  if (diff < 60_000) return "刚刚"
  if (time.isSame(now, 'day') && diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`
  if (time.isSame(now, 'day')) return `${Math.floor(diff / 3_600_000)} 小时前`
  if (time.isSame(now.subtract(1, 'day'), 'day')) return "昨天"
  return time.format('MM-DD')
}

export default function ConsolePage() {
  const { token } = antdTheme.useToken()
  const navigate = useNavigate()
  const user = useUserStore((state) => state.user)
  const visits = useVisitStore((state) => state.visits)
  const queries = useVisitStore((state) => state.queries)
  const addQuery = useVisitStore((state) => state.addQuery)
  const clearQueries = useVisitStore((state) => state.clearQueries)
  const [keyword, setKeyword] = useState('')
  const inputRef = useRef<InputRef>(null)

  const menus = useMemo(() => filterMenuByUser(appMenu, user), [user])
  const text = keyword.trim().toLowerCase()
  const hit = (...fields: string[]) => !text || fields.join(' ').toLowerCase().includes(text)

  const recent = visits
    .flatMap((item) => {
      if (item.path === '/console') return []
      const page = describe(item.path, menus)
      return page ? [{ ...item, ...page }] : []
    })
    .filter((item) => hit(item.name, item.desc))

  const recentQueries = queries.filter((item) => hit(item.query))
  const mono = { fontFamily: token.fontFamilyCode }
  const muted = { color: token.colorTextTertiary }
  const shortcut = navigator.userAgent.includes('Mac') ? '⌘ K' : 'Ctrl K'

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="app-stack app-workbench min-h-full">
      <Card className="app-workbench-search">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h1 className="m-0 text-xl leading-7 font-semibold">{"工作台"}</h1>
            <span className="text-[13px]" style={{ color: token.colorTextSecondary }}>
              {"快速检索与直达常用模块"}
            </span>
          </div>
          <Input
            ref={inputRef}
            size="large"
            allowClear
            aria-label={"搜索已访问页面或搜索记录"}
            placeholder={"搜索最近访问与搜索记录…"}
            prefix={<SearchOutlined style={muted} />}
            suffix={
              <span
                className="hidden rounded border px-2 md:inline-block py-0.5 text-[11px]"
                style={{ ...mono, ...muted, borderColor: token.colorBorderSecondary }}
              >
                {shortcut}
              </span>
            }
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            onPressEnter={() => addQuery(keyword)}
          />
        </div>
      </Card>

      <div className="grid flex-1 gap-3 lg:grid-cols-2">
        <Card className="min-w-0">
          <div className="flex min-h-9 items-center justify-between gap-4 border-b pb-2.5" style={{ borderColor: token.colorBorderSecondary }}>
            <h2 className="m-0 text-sm leading-6 font-medium">{"最近访问"}</h2>
            <span className="text-[13px] tabular-nums" style={{ ...mono, ...muted }}>
              {recent.length} {"项"}
            </span>
          </div>
          <div className="mt-3 flex flex-col">
            {recent.length === 0 ? (
              <div className="px-3 py-4 text-[13px]" style={muted}>
                {text ? "没有匹配的记录" : "暂无最近访问"}
              </div>
            ) : (
              recent.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[var(--ant-color-fill-secondary)]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ background: token.colorPrimaryBg, color: token.colorPrimary }}
                    >
                      {item.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{item.name}</span>
                      <span className="block truncate text-[13px]" style={muted}>
                        {item.desc || "工作台"}
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 text-[13px] tabular-nums" style={{ ...mono, ...muted }}>
                    {fromNow(item.at)}
                  </span>
                </button>
              ))
            )}
          </div>
        </Card>

        <Card className="min-w-0">
          <div className="flex min-h-9 items-center justify-between gap-4 border-b pb-2.5" style={{ borderColor: token.colorBorderSecondary }}>
            <h2 className="m-0 text-sm leading-6 font-medium">{"最近搜索"}</h2>
            <Button type="text" size="small" disabled={queries.length === 0} onClick={clearQueries}>
              {"清空"}
            </Button>
          </div>
          <div className="mt-3 flex flex-col">
            {recentQueries.length === 0 ? (
              <div className="px-3 py-4 text-[13px]" style={muted}>
                {text && queries.length > 0 ? "没有匹配的记录" : "暂无最近搜索记录"}
              </div>
            ) : (
              recentQueries.map((item) => (
                <button
                  key={item.query}
                  type="button"
                  onClick={() => {
                    setKeyword(item.query)
                    inputRef.current?.focus()
                  }}
                  className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[var(--ant-color-fill-secondary)]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <ClockCircleOutlined style={muted} />
                    <span className="truncate text-sm">{item.query}</span>
                  </span>
                  <span className="shrink-0 text-[13px]" style={muted}>
                    {fromNow(item.at)}
                  </span>
                </button>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
