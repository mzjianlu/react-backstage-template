export enum OperationStatus {
  /** 失败 */
  Failed = 0,
  /** 成功 */
  Success = 1,
}

/** 操作日志状态文案。 */
export function operationStatusText(status: OperationStatus) {
  return status === OperationStatus.Success ? '成功' : '失败'
}
