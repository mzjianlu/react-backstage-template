import type { ReactNode } from 'react'
import { Card, theme as antdTheme } from 'antd'

/** 登录、初始化共用的浅色表面。颜色来自当前主题 Token。 */
export default function AuthScreen({
  title,
  aside,
  children,
}: {
  title: string
  aside?: ReactNode
  children: ReactNode
}) {
  const { token } = antdTheme.useToken()

  return (
    <div
      className="flex min-h-svh flex-col"
      style={{ background: token.colorBgLayout, color: token.colorText }}
    >
      <header
        className="flex h-12 items-center px-4 text-base font-medium"
        style={{ color: token.colorPrimary }}
      >
        后台模板
      </header>
      <main className="flex flex-1 items-center justify-center gap-16 px-4 pb-10 sm:px-10">
        {aside ? <section className="hidden min-[961px]:block">{aside}</section> : null}
        <Card className="w-full max-w-[420px]" styles={{ body: { padding: 'var(--app-gap, 16px)' } }}>
          <h1 className="app-block-title text-center">{title}</h1>
          <div className="app-block-body">{children}</div>
        </Card>
      </main>
    </div>
  )
}
