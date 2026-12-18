import { theme } from 'antd'
import { tangyuanInfo } from './tangyuanInfo'
import type { ThemeDefinition } from './types'
import stylesheet from './tangyuan.css?inline'

const palette = {
  light: {
    desk: '#F4F1EA', paper: '#FFFDF9', ink: '#26211D', muted: '#6E665E', line: '#E8E2D7',
    primary: '#9E472A', hover: '#843920', soft: '#F6EAE4', danger: '#C93B3B',
    shadow: '0 1px 2px #1018140a, 0 12px 32px #1018140f',
  },
  dark: {
    desk: '#111614', paper: '#181F1C', ink: '#E8EFEA', muted: '#94A39B', line: '#28332E',
    primary: '#34B393', hover: '#42C5A4', soft: '#1A332C', danger: '#E86868',
    shadow: '0 1px 2px #0000003d, 0 12px 32px #0000005c',
  },
}

export const tangyuanTheme: ThemeDefinition = {
  ...tangyuanInfo,
  stylesheet,
  accent: mode => palette[mode].primary,
  antdTheme(mode, accent = palette[mode].primary) {
    const { desk, paper, ink, muted, line, primary, hover, soft, danger, shadow } = palette[mode]
    const dark = mode === 'dark'
    return {
      algorithm: seed => ({
        ...(dark ? theme.darkAlgorithm(seed) : theme.defaultAlgorithm(seed)),
        colorPrimary: seed.colorPrimary,
        colorError: seed.colorError,
      }),
      token: {
        colorBgLayout: desk, colorBgContainer: paper, colorBgElevated: paper,
        colorText: ink, colorTextSecondary: muted, colorTextTertiary: muted, colorTextPlaceholder: muted,
        colorBorder: line, colorBorderSecondary: line, colorSplit: line,
        colorPrimary: accent, colorInfo: accent, colorError: danger,
        ...(accent === primary && {
          colorPrimaryHover: hover, colorPrimaryBg: soft, colorLink: accent, colorLinkHover: hover,
          colorTextLightSolid: dark ? desk : paper,
        }),
        fontFamily: '"PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif',
        fontFamilyCode: '"JetBrains Mono", Consolas, monospace',
        motionDurationMid: '0.15s', motionDurationSlow: '0.2s',
        borderRadius: 8, borderRadiusLG: 12, controlHeight: 34,
        boxShadow: shadow, boxShadowSecondary: shadow,
      },
      components: {
        Form: { itemMarginBottom: 16 },
        Button: { primaryShadow: 'none', defaultShadow: 'none' },
        Menu: {
          itemHeight: 36, itemMarginInline: 12, itemMarginBlock: 4, itemBorderRadius: 8,
          itemBg: desk, subMenuItemBg: desk, itemColor: muted, itemSelectedBg: paper,
          itemSelectedColor: accent, itemHoverColor: ink, itemHoverBg: paper,
          darkItemBg: desk, darkSubMenuItemBg: desk, darkPopupBg: paper, darkItemColor: muted,
          darkItemSelectedBg: paper, darkItemSelectedColor: accent, darkItemHoverColor: ink,
          darkItemHoverBg: paper, collapsedWidth: 64,
        },
        Table: {
          headerBg: paper, headerColor: muted, headerSplitColor: 'transparent',
          cellPaddingBlockSM: 4, cellPaddingInlineSM: 10, rowHoverBg: desk,
        },
      },
    }
  },
  cssVariables(mode) {
    const { primary, shadow, paper, muted, line } = palette[mode]
    return {
      '--app-accent': primary, '--app-radius': '8px', '--app-gap': '10px', '--app-page-padding': '0px',
      '--ty-nav-shadow': mode === 'dark' ? '0 1px 2px #00000047' : '0 1px 3px #1018140f',
      '--ty-shadow': shadow, '--ty-paper': paper, '--ty-muted': muted, '--ty-line': line,
    }
  },
}
