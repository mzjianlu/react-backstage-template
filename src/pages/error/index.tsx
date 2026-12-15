import type { ReactNode } from 'react'
import { Button, Result, theme as antdTheme } from 'antd'
import { useNavigate } from 'react-router'

/** 错误结果的居中容器。整页用于尚未进入后台的场景。 */
function ErrorFrame({ full, children }: { full?: boolean; children: ReactNode }) {
  const { token } = antdTheme.useToken()

  return (
    <div
      className={
        full
          ? 'flex min-h-screen items-center justify-center px-6'
          : 'flex min-h-full items-center justify-center px-6 py-16'
      }
      style={full ? { background: token.colorBgLayout } : undefined}
    >
      {children}
    </div>
  )
}

/** 已登录但当前账号不能打开该页。 */
export function Forbidden() {
  const navigate = useNavigate()

  return (
    <ErrorFrame>
      <Result
        status="403"
        title="无权限"
        subTitle="当前账号不能访问这个页面。"
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            返回首页
          </Button>
        }
      />
    </ErrorFrame>
  )
}

/** 没有对应路由的地址。 */
export function NotFound() {
  const navigate = useNavigate()

  return (
    <ErrorFrame>
      <Result
        status="404"
        title="页面不存在"
        subTitle="你访问的地址没有对应页面。"
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            返回首页
          </Button>
        }
      />
    </ErrorFrame>
  )
}

/** 服务不可用或请求失败时的整页提示。 */
export function ServerError({ onRetry }: { onRetry: () => void }) {
  return (
    <ErrorFrame full>
      <Result
        status="500"
        title="服务器异常"
        subTitle="服务暂时无法访问，请确认服务已启动后再试。"
        extra={
          <Button type="primary" onClick={onRetry}>
            重试
          </Button>
        }
      />
    </ErrorFrame>
  )
}
