import type { Option } from '@/types/base'

export enum Status {
  /** 禁用 */
  Disabled = 0,
  /** 启用 */
  Enabled = 1,
}

/** 列表和筛选用的状态文案。 */
export function statusText(status: Status) {
  return status === Status.Enabled ? '启用' : '禁用'
}

/** 状态下拉选项，启用在前。 */
export const statusOptions: Option<Status>[] = [
  { value: Status.Enabled, label: statusText(Status.Enabled) },
  { value: Status.Disabled, label: statusText(Status.Disabled) },
]
