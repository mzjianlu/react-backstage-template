import { Empty, theme as antdTheme } from 'antd'

export default function ConsolePage() {
  const { token } = antdTheme.useToken()

  return (
    <div
      className="app-surface flex h-full min-h-80 items-center justify-center"
      style={{ background: token.colorBgContainer, borderRadius: 'var(--app-radius, 2px)' }}
    >
      <Empty description="工作台还没有内容" />
    </div>
  )
}
