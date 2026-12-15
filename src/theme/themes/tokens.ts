import type { ThemeConfig } from 'antd'

/** 全站种子。背景、文字、边框由亮色或暗色算法派生，不在这里写死。 */
export const themeSeed: ThemeConfig['token'] = {
  colorPrimary: '#1677ff',
  colorInfo: '#1677ff',
  colorSuccess: '#52c41a',
  colorWarning: '#faad14',
  colorError: '#ff4d4f',
  borderRadius: 2,
  fontSize: 14,
  controlHeight: 32,
  fontFamily: "'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  boxShadow: 'none',
  boxShadowSecondary: 'none',
  boxShadowTertiary: 'none',
}
