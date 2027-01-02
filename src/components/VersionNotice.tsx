import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Alert, Button } from 'antd'

const checkIntervalMs = 60_000

type VersionFile = {
  hash?: string
}

/** 生产环境对比构建哈希。未确认前用蒙版挡住页面，确认后才刷新。 */
export function VersionNotice() {
  const [outdated, setOutdated] = useState(false)

  useEffect(() => {
    const current = __APP_BUILD_HASH__
    if (!import.meta.env.PROD || !current) return

    let stopped = false

    async function check() {
      if (stopped) return
      try {
        const response = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
        if (!response.ok) return
        const body = (await response.json()) as VersionFile
        if (!body.hash || body.hash === current) return
        setOutdated(true)
      } catch {
        // 版本文件暂时不可用时保持当前页面。
      }
    }

    function onVisible() {
      if (document.visibilityState !== 'visible') return
      void check()
    }

    void check()
    const timer = window.setInterval(() => {
      void check()
    }, checkIntervalMs)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      stopped = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  if (!outdated) return null

  return createPortal(
    <div
      className="fixed inset-0 flex items-start justify-center px-6 pt-8"
      style={{ zIndex: 2000, background: 'rgba(0, 0, 0, 0.45)' }}
    >
      <Alert
        className="w-full max-w-lg shadow"
        type="info"
        showIcon
        title="发现新版本"
        description="页面已更新，请确认后刷新再继续操作。"
        action={
          <Button type="primary" size="small" onClick={() => window.location.reload()}>
            确认
          </Button>
        }
      />
    </div>,
    document.body,
  )
}
