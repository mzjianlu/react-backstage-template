import { UserOutlined } from '@ant-design/icons'
import { Avatar, theme as antdTheme } from 'antd'

function resolveSrc(src?: string) {
  if (!src) return undefined
  if (/^(https?:|data:|blob:)/i.test(src)) return src
  const base = import.meta.env.VITE_BASE_URL.replace(/\/$/, '')
  return `${base}${src.startsWith('/') ? src : `/${src}`}`
}

/** 用户头像。有图片用图片，否则用姓名的第一个字。 */
export function UserAvatar({
  size,
  src,
  name,
  round = false,
}: {
  size: number
  src?: string
  name?: string
  round?: boolean
}) {
  const { token } = antdTheme.useToken()
  const label = name?.trim() ?? ''
  const letter = Array.from(label)[0]

  return (
    <Avatar
      size={size}
      src={resolveSrc(src)}
      alt={label}
      shape={round ? 'circle' : 'square'}
      icon={letter ? undefined : <UserOutlined />}
      style={{
        borderRadius: round ? '50%' : token.borderRadius,
        overflow: 'hidden',
        ...(letter
            ? {
              backgroundColor: token.colorPrimaryBg,
              color: token.colorPrimaryText,
              fontWeight: 500,
              fontSize: Math.round(size / 2),
              lineHeight: 1,
            }
          : {}),
      }}
    >
      {letter}
    </Avatar>
  )
}
