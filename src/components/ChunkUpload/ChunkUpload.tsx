import { Progress, Upload } from 'antd'
import type { UploadFile, UploadProps } from 'antd'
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
  /** 使用拖拽上传区域。 */
  dragger?: boolean
  /** 是否允许一次选择多个文件。 */
  multiple?: boolean
  /** 是否展示已选文件列表。默认展示。 */
  showUploadList?: boolean
  /** 额外校验；返回错误文案则取消上传。 */
  validateFile?: (file: File) => string | void
  children?: ReactNode | ((state: { uploading: boolean; percent: number }) => ReactNode)
  onSuccess?: (file: UploadedFile) => void
  onError?: (error: Error) => void
  onProgress?: (percent: number) => void
  /** 从列表移除已成功上传的文件后触发，便于页面同步已选文件。 */
  onRemove?: (file: UploadedFile) => void
  /** 整批上传状态变化。外部提交按钮可据此判断是否仍在上传。 */
  onUploadingChange?: (uploading: boolean) => void
}

/** 切片上传组件，基于 antd Upload + 自定义请求。多选时按选择顺序逐个上传。关闭界面不会中断进行中的上传。 */
export function ChunkUpload({
  type,
  accept,
  className,
  maxSize = 0,
  chunkSize = defaultChunkSize,
  disabled,
  dragger,
  multiple = false,
  showUploadList = true,
  validateFile,
  children,
  onSuccess,
  onError,
  onProgress,
  onRemove,
  onUploadingChange,
}: ChunkUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [percent, setPercent] = useState(0)
  const mountedRef = useRef(true)
  const uploadingRef = useRef(false)
  const activeRef = useRef(0)
  const queueRef = useRef(Promise.resolve())
  const percentsRef = useRef(new Map<string, number>())
  const onSuccessRef = useRef(onSuccess)
  const onErrorRef = useRef(onError)
  const onProgressRef = useRef(onProgress)
  const onRemoveRef = useRef(onRemove)
  const onUploadingChangeRef = useRef(onUploadingChange)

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
    onRemoveRef.current = onRemove
    onUploadingChangeRef.current = onUploadingChange
  }, [onError, onProgress, onRemove, onSuccess, onUploadingChange])

  function updateUploading(next: boolean) {
    if (uploadingRef.current === next) {
      return
    }
    uploadingRef.current = next
    if (mountedRef.current) {
      setUploading(next)
    }
    onUploadingChangeRef.current?.(next)
  }

  function syncProgress() {
    const values = [...percentsRef.current.values()]
    const next = values.length
      ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
      : 0
    if (!mountedRef.current) {
      return next
    }
    setPercent(next)
    onProgressRef.current?.(next)
    return next
  }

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
    const raw = file as File & { uid?: string }
    const uid = raw.uid ?? `${raw.name}-${raw.size}-${raw.lastModified}`
    activeRef.current += 1
    percentsRef.current.set(uid, 0)
    updateUploading(true)
    if (mountedRef.current) {
      syncProgress()
    }
    const run = async () => {
      try {
        const result = await uploadFileByChunk(raw, {
          type,
          chunkSize,
          onProgress: (next) => {
            percentsRef.current.set(uid, next)
            syncProgress()
            antProgress?.({ percent: next })
          },
        })
        onSuccessRef.current?.(result)
        if (mountedRef.current) {
          ok?.(result)
        }
      } catch (err: unknown) {
        const error = err instanceof Error ? err : new Error("切片上传失败")
        onErrorRef.current?.(error)
        if (mountedRef.current) {
          fail?.(error)
        }
      } finally {
        percentsRef.current.delete(uid)
        activeRef.current = Math.max(0, activeRef.current - 1)
        if (activeRef.current === 0) {
          updateUploading(false)
          if (mountedRef.current) {
            setPercent(0)
          }
        } else if (mountedRef.current) {
          syncProgress()
        }
      }
    }
    queueRef.current = queueRef.current.then(run, run)
  }

  const handleRemove: UploadProps['onRemove'] = (file: UploadFile<UploadedFile>) => {
    const uploaded = file.response
    if (file.status === 'done' && uploaded) {
      onRemoveRef.current?.(uploaded)
    }
  }

  const uploadProps: UploadProps = {
    accept,
    multiple,
    maxCount: multiple ? undefined : 1,
    showUploadList,
    disabled: disabled || (!multiple && uploading),
    beforeUpload,
    customRequest,
    onRemove: handleRemove,
    children: typeof children === 'function' ? children({ uploading, percent }) : children,
  }

  return (
    <div
      className={
        dragger
          ? className
            ? `flex w-full flex-col ${className}`
            : 'flex w-full flex-col'
          : className
            ? `inline-flex min-w-40 flex-col ${className}`
            : 'inline-flex min-w-40 flex-col'
      }
    >
      {dragger ? <Upload.Dragger {...uploadProps} /> : <Upload {...uploadProps} />}
      {uploading ? <Progress className="mt-2" percent={percent} size="small" status="active" /> : null}
    </div>
  )
}
