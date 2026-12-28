export enum LoginStatus {
  /** 失败 */
  Failed = 0,
  /** 成功 */
  Success = 1,
}

/** 登录日志状态文案。 */
export function loginStatusText(status: LoginStatus) {
  return status === LoginStatus.Success ? '成功' : '失败'
}
