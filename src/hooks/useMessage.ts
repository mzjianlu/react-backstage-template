import { App } from 'antd'
import { useCallback } from 'react'
import { ApiType } from '@/types/http'

/** 按接口提示类型弹出 Ant Design 消息。只能在组件里调用。 */
export function useMessage() {
  const { message } = App.useApp()

  return useCallback((type: number, content: string) => {
    if (!content) {
      return
    }
    switch (type) {
      case ApiType.Success:
        return message.success(content)
      case ApiType.Warning:
        return message.warning(content)
      case ApiType.Error:
        return message.error(content)
      case ApiType.Info:
      default:
        return message.info(content)
    }
  }, [message])
}
