import { getBlob } from '@/utils/blob'
import { get, post } from '@/utils/request'
import type { UploadType } from '@/constants/enums'
import type { ChunkInitResult, ChunkStatus, UploadedFile } from '@/types/file'

const chunkTimeout = 60_000

/** 初始化切片上传，返回已上传分片索引。 */
export function initChunkUpload(data: {
  hash: string
  size: number
  chunk_size: number
  total: number
}) {
  return post<ChunkInitResult>('/file/chunk/init', data)
}

/** 上传单个分片。 */
export function uploadChunk(data: { hash: string; index: number; total: number; file: Blob }) {
  const form = new FormData()
  form.append('hash', data.hash)
  form.append('index', String(data.index))
  form.append('total', String(data.total))
  form.append('file', data.file)
  return post<null>('/file/chunk', form, { timeout: chunkTimeout })
}

/** 合并分片并落盘。 */
export function mergeChunkUpload(data: {
  hash: string
  orig_name: string
  size: number
  total: number
  type: UploadType
}) {
  return post<UploadedFile>('/file/chunk/merge', data, { timeout: chunkTimeout })
}

/** 查询切片上传进度。 */
export function getChunkStatus(hash: string) {
  return get<ChunkStatus>(`/file/chunk/${encodeURIComponent(hash)}`)
}

/** 按文件名读取已上传文件。 */
export function getFileBlob(name: string) {
  return getBlob(`/file/${encodeURIComponent(name)}`)
}
