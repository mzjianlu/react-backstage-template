---
name: tangyuan
typography:
  body:
    fontSize: 14px
  section-title:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
spacing:
  section: 16px
---

## Overview

tangyuan 是面向高频查询和编辑的管理后台。让用户一眼找到筛选条件、数据和可执行的操作。用对齐、留白和分隔线区分层级，保持内容紧凑。

## Colors

主色跟随用户偏好。优先继承 [Ant Design 主题](src/App.tsx)，自定义区域通过 `theme.useToken()` 取当前主题的 `colorBgContainer`、`colorText`、`colorBorderSecondary` 等语义色。状态用文字或图标辅助辨识。

## Typography

正文继承[全局字体](src/theme/themes/tokens.ts)。页面标题由布局提供，区块标题用 `.app-block-title`，内容用 `.app-block-body`，沿用[现有字号、字重和分隔线](src/theme/theme.css)。

## Layout

- [后台布局](src/layouts/AdminLayout/index.tsx)已提供面包屑和水平内边距 `--app-page-padding`，业务页避免重复添加。
- 相关字段和操作就近排列。纵向区块优先用 `.app-stack`，自定义布局沿用 `var(--app-gap)`。已有容器提供间距时避免叠加。

## Elevation & Depth

[默认主题](src/theme/themes/default.ts)采用小圆角、无阴影。业务页避免写死白底、圆角或模糊效果。

## 节日装饰

- 圣诞彩灯、飘雪等叠加在当前主题上，保留用户选择的主题、明暗模式和主色。关闭装饰或活动结束后，页面恢复原貌。
- 优先装饰页头、侧栏和页面边角。纯装饰不挤占布局、不遮挡内容和弹窗、不拦截操作，并对辅助技术隐藏。
- 遵循[装饰与动效偏好](src/theme/provider.tsx)。关闭装饰时不渲染，插槽传入 `motion=false` 时仅展示静态装饰或省略特效。页面隐藏时暂停持续动画，卸载时清理动画、定时器和监听器。

## Components

- **列表**参考[用户管理](src/pages/system/user/index.tsx)。筛选区在上，主操作放在表格工具栏，单行操作放在行末，批量操作随选择出现。`PageTable` 已提供卡片和滚动区，无需再包一层。
- **弹窗**参考[创建用户](src/pages/system/user/components/CreateUserModal.tsx)。短表单优先纵向排列，校验提示靠近字段，提交时确认按钮显示加载状态，失败时保留输入。
- **设置页**参考[基本资料](src/pages/system/settings/basic/index.tsx)。限制表单阅读宽度，空间不足时允许相邻区域换行。
