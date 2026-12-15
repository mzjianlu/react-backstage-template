import type { Option } from '@/types/base'
import { chinesePhonePattern } from '../regex'

export interface DialCode extends Option<number> {
  name: string
  pattern: RegExp
  maxLength: number
}

export const dialCodeOptions: DialCode[] = [
  { value: 86, label: '+86', name: '中国大陆', pattern: chinesePhonePattern, maxLength: 11 },
]
