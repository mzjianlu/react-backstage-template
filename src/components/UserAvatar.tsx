import { UserOutlined } from '@ant-design/icons'
import { Avatar, theme as antdTheme } from 'antd'
import { useEffect, useState } from 'react'
import { getFileBlob } from '@/services/file'

const storedFileName = /^[0-9a-f]{32}\.[A-Za-z0-9]{1,16}$/

function storedFile(src: string) {
  const name = src.split('/').pop() ?? ''
  return storedFileName.test(name) ? name : undefined
}

function directSrc(src: string) {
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
  const [imageSrc, setImageSrc] = useState<string>()

  useEffect(() => {
    let cancelled = false
    let objectUrl: string | undefined

    async function load() {
      if (!src) {
        setImageSrc(undefined)
        return
      }
      const fileName = storedFile(src)
      if (!fileName) {
        setImageSrc(directSrc(src))
        return
      }
      try {
        const blob = await getFileBlob(fileName)
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setImageSrc(objectUrl)
      } catch {
        if (!cancelled) setImageSrc(undefined)
      }
    }

    void load()
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [src])

  return (
    <Avatar
      size={size}
      src={imageSrc}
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
