import type { AxiosRequestConfig } from 'axios'
import { requestRaw } from '@/utils/request'
import { ApiCode, ApiError, ApiType, type ApiBody } from '@/types/http'

async function readJsonBlob(blob: Blob) {
  const text = await blob.text()
  try {
    return JSON.parse(text) as ApiBody<unknown>
  } catch {
    throw new ApiError(ApiType.Error, text || '下载失败')
  }
}

async function ensureFileBlob(blob: Blob) {
  if (!blob.type.includes('application/json')) {
    return blob
  }
  const payload = await readJsonBlob(blob)
  if (payload.code !== ApiCode.Success) {
    throw new ApiError(payload.type ?? ApiType.Error, payload.message || '下载失败')
  }
  throw new ApiError(ApiType.Error, '下载失败')
}

/** 按地址读取需登录的二进制内容。 */
export async function getBlob(url: string, config?: AxiosRequestConfig) {
  const response = await requestRaw<Blob>({
    ...config,
    method: config?.method ?? 'GET',
    url,
    responseType: 'blob',
  })
  return ensureFileBlob(response.data)
}

/** 把已有 Blob 保存为本地文件。 */
export function saveBlob(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  link.click()
  URL.revokeObjectURL(objectUrl)
}

/** 下载需登录的文件并保存到本地。 */
export async function downloadBlob(url: string, filename: string, config?: AxiosRequestConfig) {
  const blob = await getBlob(url, config)
  saveBlob(blob, filename)
}
