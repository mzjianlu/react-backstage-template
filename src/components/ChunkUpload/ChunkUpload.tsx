import { Progress, Upload } from 'antd'
import type { UploadProps } from 'antd'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { defaultChunkSize, uploadFileByChunk } from './upload'
import type { UploadType } from '@/constants/enums'
import type { UploadedFile } from '@/types/file'

export interface ChunkUploadProps {
  /** 上传类型，必填。 */
  type: UploadType
  accept?: string
  className?: string
  /** 整文件大小上限（字节）；不传或 ≤0 不限制，由分片数与请求体上限约束。 */
  maxSize?: number
  /** 分片大小（字节），默认 2MB。 */
  chunkSize?: number
  disabled?: boolean
  /** 额外校验；返回错误文案则取消上传。 */
  validateFile?: (file: File) => string | void
  children?: ReactNode | ((state: { uploading: boolean; percent: number }) => ReactNode)
  onSuccess?: (file: UploadedFile) => void
  onError?: (error: Error) => void
  onProgress?: (percent: number) => void
}

/** 切片上传组件，基于 antd Upload + 自定义请求。关闭界面不会中断进行中的上传。 */
export function ChunkUpload({
  type,
  accept,
  className,
  maxSize = 0,
  chunkSize = defaultChunkSize,
  disabled,
  validateFile,
  children,
  onSuccess,
  onError,
  onProgress,
}: ChunkUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [percent, setPercent] = useState(0)
  const mountedRef = useRef(true)
  const onSuccessRef = useRef(onSuccess)
  const onErrorRef = useRef(onError)
  const onProgressRef = useRef(onProgress)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    onSuccessRef.current = onSuccess
    onErrorRef.current = onError
    onProgressRef.current = onProgress
  }, [onError, onProgress, onSuccess])

  const beforeUpload: UploadProps['beforeUpload'] = (file) => {
    if (maxSize > 0 && file.size > maxSize) {
      const err = new Error("文件超过大小限制")
      onError?.(err)
      return Upload.LIST_IGNORE
    }
    const custom = validateFile?.(file)
    if (custom) {
      onError?.(new Error(custom))
      return Upload.LIST_IGNORE
    }
    return true
  }

  const customRequest: UploadProps['customRequest'] = ({ file, onSuccess: ok, onError: fail, onProgress: antProgress }) => {
    const raw = file as File
    if (mountedRef.current) {
      setUploading(true)
      setPercent(0)
    }
    void uploadFileByChunk(raw, {
      type,
      chunkSize,
      onProgress: (next) => {
        if (!mountedRef.current) {
          return
        }
        setPercent(next)
        onProgressRef.current?.(next)
        antProgress?.({ percent: next })
      },
    })
      .then((result) => {
        onSuccessRef.current?.(result)
        if (mountedRef.current) {
          ok?.(result)
        }
      })
      .catch((err: unknown) => {
        const error = err instanceof Error ? err : new Error("切片上传失败")
        onErrorRef.current?.(error)
        if (mountedRef.current) {
          fail?.(error)
        }
      })
      .finally(() => {
        if (mountedRef.current) {
          setUploading(false)
        }
      })
  }

  return (
    <div className={className ? `inline-flex min-w-40 flex-col ${className}` : 'inline-flex min-w-40 flex-col'}>
      <Upload
        accept={accept}
        showUploadList={false}
        disabled={disabled || uploading}
        beforeUpload={beforeUpload}
        customRequest={customRequest}
      >
        {typeof children === 'function' ? children({ uploading, percent }) : children}
      </Upload>
      {uploading ? <Progress className="mt-2" percent={percent} size="small" status="active" /> : null}
    </div>
  )
}
