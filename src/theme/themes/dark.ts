import type { ThemeConfig } from 'antd'

/**
 * UI/UX Pro Max 的 OLED 暗色。只在暗色模式合并。
 * 页面纯黑，容器 #121212，正文 #E0E0E0。主题色不在这里改。
 */
export const proMaxDarkToken: ThemeConfig['token'] = {
  colorBgBase: '#000000',
  colorBgLayout: '#000000',
  colorBgContainer: '#121212',
  colorBgElevated: '#1c1c1c',
  colorBgSpotlight: '#0A0E27',
  colorText: '#E0E0E0',
  colorTextSecondary: '#A6A6A6',
  colorTextTertiary: '#8C8C8C',
  colorTextPlaceholder: '#8C8C8C',
  colorBorder: '#2A2A2A',
  colorBorderSecondary: '#222222',
  colorSplit: '#222222',
}

/** 暗色菜单去掉 antd 默认的海军蓝底，改成同一套黑灰。 */
export const proMaxDarkMenu: ThemeConfig['components'] = {
  Menu: {
    darkItemBg: '#121212',
    darkPopupBg: '#1c1c1c',
    darkSubMenuItemBg: '#000000',
    darkItemColor: '#E0E0E0',
    darkItemHoverColor: '#FFFFFF',
    darkGroupTitleColor: '#A6A6A6',
  },
}
