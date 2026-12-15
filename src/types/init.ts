/** 创建创始人。 */
export interface CreateFounderRequest {
  nickname: string
  phone: string
  password: string
}

/** 创始人用户。没有创始人时接口数据为空。 */
export interface Founder {
  id: string
  nickname: string
  phone: string
  avatar: string
}
