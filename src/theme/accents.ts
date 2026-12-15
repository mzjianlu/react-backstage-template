/** 可选主题色。白色勾选标记在这些颜色上达到图形对比。 */
export const themeAccents = [
  { name: '拂晓蓝', color: '#1677ff' },
  { name: '极光绿', color: '#08979c' },
  { name: '酱紫', color: '#722ed1' },
  { name: '火山', color: '#d4380d' },
  { name: '明青', color: '#006d75' },
  { name: '品红', color: '#c41d7f' },
] as const

export const defaultAccent = themeAccents[0].color

export function normalizeAccent(value: unknown) {
  return themeAccents.some((item) => item.color === value) ? (value as string) : defaultAccent
}
