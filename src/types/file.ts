export enum StorageMode {
  File = 1,
  Avatar = 2,
}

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
  mode: StorageMode
  path: string
  size: number
  ext: string
}
