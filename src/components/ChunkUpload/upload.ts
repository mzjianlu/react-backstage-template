import { initChunkUpload, mergeChunkUpload, uploadChunk } from '@/services/file'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js'
import { UploadType } from '@/constants/enums'
import type { UploadedFile } from '@/types/file'

export const defaultChunkSize = 2 << 20
const defaultConcurrency = 1
const chunkAttempts = 3

export interface ChunkUploadOptions {
  type: UploadType
  chunkSize?: number
  concurrency?: number
  onProgress?: (percent: number) => void
}

/**
 * 生成切片上传会话键（小写 hex）。
 * 小文件（≤32MB）对内容做 SHA-256；大文件用 name/size/lastModified 指纹，避免整文件读入内存。
 * 使用 @noble/hashes，不依赖仅在安全上下文可用的 crypto.subtle。
 */
async function fileUploadHash(file: File): Promise<string> {
  if (file.size <= 32 << 20) {
    return bytesToHex(sha256(new Uint8Array(await file.arrayBuffer())))
  }
  return bytesToHex(sha256(utf8ToBytes(`meta:${file.name}:${file.size}:${file.lastModified}`)))
}

async function runPool<T>(items: T[], limit: number, worker: (item: T) => Promise<void>) {
  let cursor = 0
  let failure: unknown
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor
      cursor += 1
      try {
        await worker(items[index]!)
      } catch (err) {
        failure ??= err
      }
    }
  })
  await Promise.all(runners)
  if (failure !== undefined) {
    throw failure
  }
}

async function uploadChunkWithRetry(data: { hash: string; index: number; total: number; file: Blob }) {
  let last: unknown
  for (let attempt = 1; attempt <= chunkAttempts; attempt += 1) {
    try {
      await uploadChunk(data)
      return
    } catch (err) {
      last = err
    }
  }
  throw last instanceof Error ? last : new Error('切片上传失败')
}

/**
 * 按哈希切片上传文件，支持断点续传。分片按顺序上传。
 * 单片失败会重试，不会中断其余分片；调用方卸掉界面后请求仍会继续，直到合并或全部重试失败。
 */
export async function uploadFileByChunk(
  file: File,
  options: ChunkUploadOptions,
): Promise<UploadedFile> {
  const chunkSize = options.chunkSize ?? defaultChunkSize
  const concurrency = options.concurrency ?? defaultConcurrency
  const total = Math.max(1, Math.ceil(file.size / chunkSize))
  const hash = await fileUploadHash(file)

  const payload = await initChunkUpload({
    hash,
    size: file.size,
    chunk_size: chunkSize,
    total,
  })
  const uploaded = new Set(payload.data.uploaded ?? [])
  const pending = Array.from({ length: total }, (_, index) => index).filter((index) => !uploaded.has(index))

  let finished = uploaded.size
  const report = () => {
    options.onProgress?.(Math.min(100, Math.round((finished / total) * 100)))
  }
  report()

  await runPool(pending, concurrency, async (index) => {
    const start = index * chunkSize
    const blob = file.slice(start, Math.min(start + chunkSize, file.size))
    await uploadChunkWithRetry({ hash, index, total, file: blob })
    finished += 1
    report()
  })

  {
    const payload = await mergeChunkUpload({
      hash,
      orig_name: file.name,
      size: file.size,
      total,
      type: options.type,
    })
    return payload.data
  }
}
