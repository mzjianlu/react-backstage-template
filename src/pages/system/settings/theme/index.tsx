import { CheckOutlined } from '@ant-design/icons'
import { Button, ConfigProvider, Space } from 'antd'
import { themeAccents } from '@/theme/accents'
import { useThemeStore } from '@/stores'
import { useTheme } from '@/theme'

/** 主题色。 */
export default function ThemePage() {
  const { accent, setAccent, current } = useTheme()

  const mode = useThemeStore(state => state.theme)
  const colors = current.accent
    ? [{ name: '跟随明暗模式', color: current.accent(mode) }, ...themeAccents]
    : themeAccents

  return (
    <section>
      <h2 className="app-block-title">主题色</h2>
      <div className="app-block-body">
        <Space wrap size={16} role="radiogroup" aria-label="主题色">
          {colors.map((item) => {
            const checked = item.color === accent
            return (
              <ConfigProvider key={item.color} theme={{ token: { colorPrimary: item.color } }}>
                <Button
                  shape="circle"
                  type="primary"
                  aria-label={item.name}
                  aria-pressed={checked}
                  icon={<CheckOutlined style={{ opacity: checked ? 1 : 0 }} />}
                  title={item.name}
                  onClick={() => setAccent(item.color)}
                />
              </ConfigProvider>
            )
          })}
        </Space>
      </div>
    </section>
  )
}
