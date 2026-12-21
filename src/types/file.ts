/** 切片初始化结果。 */
export interface ChunkInitResult {
  hash: string
  uploaded: number[]
}

/** 切片进度。 */
export interface ChunkStatus {
  hash: string
  uploaded: number[]
}

export interface UploadedFile {
  id: string
  name: string
  orig_name: string
  path: string
  size: number
  ext: string
}
