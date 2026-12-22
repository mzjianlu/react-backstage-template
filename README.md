# react前端后台模板

基于 React 19、TypeScript 6、Vite 8 和 Ant Design 6 的管理后台。使用 React Router 8 管理路由，Zustand 管理共享状态，Axios 访问接口，Tailwind CSS 4 辅助排版。

## 本地运行

使用 Node.js 24 和 pnpm。后续命令都在仓库根目录执行。

```sh
npx pnpm install
npx pnpm dev:mock
```

打开 [本地 Mock](http://127.0.0.1:5174)，用管理员 `13800000001` 或只读用户 `13800000002` 登录，密码填任意非空模拟值。[Mock 数据](mock/api.ts)保存在内存中，重启开发服务后重置。需要验证首次初始化时，在启动前设置环境变量 `VITE_MOCK_EMPTY=1`。

| 命令 | 用途 |
| --- | --- |
| `npx pnpm dev:mock` | 独立运行前端，Vite 在 `/__mock` 提供模拟接口 |
| `npx pnpm dev` | 连接真实后端，默认地址为 [localhost:5173](http://localhost:5173) |
| `npx pnpm lint` | 运行 Oxlint |
| `npx pnpm build` | TypeScript 检查并构建到 `dist/` |
| `npx pnpm preview` | 本地预览构建产物，需先构建，未启用 Mock |

真实联调时，在 `.env` 中将 `VITE_BASE_URL` 指向接口根地址（如 `http://127.0.0.1:8080`），将 `VITE_ADMIN_ROLE_CODE` 设为后端的管理员角色编码。修改后重启开发服务。

## 代码入口

| 要做的事 | 从哪里开始 |
| --- | --- |
| 查应用入口和全局配置 | [main.tsx](src/main.tsx) → [App.tsx](src/App.tsx) |
| 新增业务页 | 参考[用户列表](src/pages/system/user/index.tsx)，在[菜单](src/router/menus.ts)和[路由](src/router/routes.tsx)核对路径，操作权限用 [Permission](src/components/Permission.tsx) |
| 调整通用列表 | 页面顶层用 [SearchForm](src/components/SearchForm.tsx) 做筛选，[PageTable](src/components/PageTable/PageTable.tsx) 负责工具栏、表格、分页和批量操作栏 |
| 对接接口 | [services](src/services/) 按资源组织请求，[types](src/types/) 放共享类型，[请求层](src/utils/request.ts)注入令牌、解包成功响应，鉴权请求遇到 401 时尝试刷新并重试一次 |
| 调整共享状态 | [stores](src/stores/) 管理会话、用户、明暗模式和侧栏折叠等状态 |

## 主题开发

**换主题通常不需要逐个修改组件。** 先确定变化范围。最小的样式改动是一个有明确用途的值，例如容器背景色。只有组件写死了对应样式、局部覆盖了主题，或需要新增结构时，才回到组件调整。

| 需求 | 最小改动范围 | 位置 |
| --- | --- | --- |
| 新增一个可选主色 | 一条色值配置 | [accents.ts](src/theme/accents.ts) |
| 改容器背景、文字、圆角 | Ant Design Token，如 `colorBgContainer`、`colorText`、`borderRadius` | [汤圆主题](src/theme/themes/tangyuan.ts) |
| 只改一类控件，如菜单项高度 | 该主题的 `antdTheme(mode).components.Menu.itemHeight` | [汤圆主题的 Menu 配置](src/theme/themes/tangyuan.ts) |
| 改页面留白、区块间距、自定义面板圆角 | `cssVariables(mode)` 中的 `--app-page-padding`、`--app-gap`、`--app-radius` | [主题定义](src/theme/themes/)和[公共样式](src/theme/theme.css) |
| 增加页头彩灯等局部装饰 | 一个装饰组件和对应插槽 | [DecorationSlot](src/theme/slots.tsx) |
| 侧栏导航改为顶部导航 | 后台布局和导航结构 | [AdminLayout](src/layouts/AdminLayout/index.tsx) |

### 样式怎样传到页面

[ThemeProvider](src/theme/provider.tsx) 按保存的主题 id 加载主题。唯一内置主题为汤圆，旧版或未注册的 id 回退到 `tangyuan`。[App.tsx](src/App.tsx) 把当前明暗模式对应的配置交给 Ant Design 的 `ConfigProvider`，[surface.ts](src/theme/surface.ts) 把 CSS 变量和可选样式表写入文档。用户主色会覆盖 `colorPrimary`、`colorInfo` 和 `--app-accent`。

Ant Design 控件继承配置。自定义区域参考[控制台](src/pages/console/index.tsx)，读取有明确用途的颜色和尺寸，避免按主题 ID 分支。

```tsx
import { theme } from 'antd'

function Panel() {
  const { token } = theme.useToken()
  return (
    <section
      style={{
        background: token.colorBgContainer,
        color: token.colorText,
        borderRadius: 'var(--app-radius, 2px)',
        padding: 'var(--app-gap, 16px)',
      }}
    >
      内容
    </section>
  )
}
```

例如，把整个主题的圆角改成 8px 时，同时检查 Ant Design 的 `borderRadius` 和自定义面板的 `--app-radius`。两者目前分别配置。若菜单也要同步，再检查 `Menu.itemBorderRadius`。单个页面只需要调整内容排列时，直接在页面内处理。

### 新增一种主题

1. 在 [src/theme/themes/](src/theme/themes/) 内按 [ThemeDefinition](src/theme/themes/types.ts) 定义主题，并保留自己的 `id`。简单风格参考 [tangyuan.ts](src/theme/themes/tangyuan.ts)。仅引用主题包内文件和外部依赖。
2. 在 [builtinThemes](src/theme/themes/index.ts) 增加同一 ID 的条目，用 `load` 按需导入。设置页不展示主题风格，已保存的主题 id 会在进入应用时恢复。
3. 登录后打开 [Mock 主题设置](http://127.0.0.1:5174/system/settings/theme)，切换主色和顶栏明暗模式。刷新确认偏好保留。

## Layout 与装饰

布局决定区域位置、滚动边界和插槽层级，主题决定这些区域的外观。同一套导航和内容结构可复用一份布局。

- [AuthLayout](src/layouts/AuthLayout/index.tsx) 供登录和初始化共用，负责品牌区、插画区和表单卡片。
- [AdminLayout](src/layouts/AdminLayout/index.tsx) 管理侧栏、顶栏、面包屑和内容区。业务页通过 `Outlet` 渲染，只编排自己的内容。将来接入子应用时也由主应用保留外层布局和主题控制权。
- 改侧栏宽度时，注意 [PageTable 的固定批量操作栏](src/components/PageTable/PageTable.tsx)也写了展开和折叠偏移量 `220/64px`。若要支持可变宽度，建议由布局统一提供当前偏移量，列表只读取该值。验收时勾选一行，再收起和展开侧栏检查对齐。

### 节日装饰的边界

目前插槽从**当前主题**读取装饰。[App.tsx](src/App.tsx) 提供 `background` 和 `floating`，两者都在路由内容下方，不透明布局会挡住它们。后台布局另有 `header`、`sidebar`、`page-corner`、`action` 四个插槽。

若要增加圣诞彩灯，建议先做一个 `header` 装饰，由主应用按活动状态叠加，保留用户的主题 id、明暗模式和主色。独立的节日启停与叠加逻辑尚未实现。全屏飘雪还需确认前景层级，避免遮挡表单、弹窗或拦截点击。

界面细节见 [DESIGN.md](DESIGN.md)，开发约束见 [AGENTS.md](AGENTS.md)。
