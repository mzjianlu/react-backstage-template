import { post } from '@/utils/request'
import type { Page, PageRequest } from '@/types/http'
import type { LoginLog, LoginLogPageQuery } from '@/types/loginLog'

/** 获取登录日志分页。 */
export function getLoginLogPage(data: PageRequest<LoginLogPageQuery>) {
  return post<Page<LoginLog>>('/loginLog/page', data)
}
