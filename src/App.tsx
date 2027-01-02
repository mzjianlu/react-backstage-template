import { Suspense, useEffect } from 'react'
import { RouterProvider } from 'react-router'
import { StyleProvider } from '@ant-design/cssinjs'
import { App as AntdApp, ConfigProvider, Spin } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { VersionNotice } from '@/components/VersionNotice'
import { DecorationSlot, ThemeProvider, useTheme } from './theme'
import { applyDocumentTheme, useThemeStore } from '@/stores'
import { router } from './router'

export default function App() {
  const mode = useThemeStore((state) => state.theme)

  useEffect(() => {
    applyDocumentTheme(mode)
  }, [mode])

  return (
    <StyleProvider layer>
      <ThemeProvider>
        <ThemedShell />
      </ThemeProvider>
    </StyleProvider>
  )
}

function ThemedShell() {
  const mode = useThemeStore((state) => state.theme)
  const { current, accent } = useTheme()
  const theme = current.antdTheme(mode, accent)

  return (
    <ConfigProvider
      locale={zhCN}
      modal={{ centered: true }}
      theme={{
        ...theme,
        token: {
          ...theme.token,
          colorPrimary: accent,
          colorInfo: accent,
        },
      }}
    >
      <AntdApp>
        <div className="relative min-h-screen">
          <DecorationSlot name="background" className="fixed inset-0 z-0" />
          <DecorationSlot name="floating" className="fixed inset-0 z-0" />
          <div className="relative z-[1]">
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center">
                  <Spin />
                </div>
              }
            >
              <RouterProvider router={router} />
            </Suspense>
          </div>
          <VersionNotice />
        </div>
      </AntdApp>
    </ConfigProvider>
  )
}
