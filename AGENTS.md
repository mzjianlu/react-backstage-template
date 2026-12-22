# 前端开发约束

通用规则见[根目录 AGENTS.md](../AGENTS.md)。

## 界面开发

- 涉及页面、组件、样式或交互变更时，先读 [DESIGN.md](DESIGN.md)。
- 不确定 Ant Design 组件用法时，先核对项目已安装版本的类型，再按需查[官方组件索引](https://ant.design/llms.txt)或[官方 CLI](https://ant.design/docs/react/cli/)。

## 代码归属

- 页面入口放在 `src/pages/<业务路径>/index.tsx`。拆出的页面私有组件放在同级 `components/`，跨页面复用的组件放在 `src/components/`。页面间不引用彼此的私有实现。
- 接口按业务资源放在 `src/services/`，请求、响应和共享业务类型放在 `src/types/`。页面和组件私有类型就近定义。
- 接口调用使用 `src/utils/request.ts`，由请求层统一注入令牌、刷新登录态并处理业务错误。成功时返回完整响应。`await` 用 `payload` 接住，业务数据从 `payload.data` 读取，提示用 `src/hooks/useMessage.ts` 按 `payload.type` 和 `payload.message` 弹出。
- 页面临时状态用 React 局部状态，表单用 Ant Design Form，跨页面共享状态复用 `src/stores/` 中的 Zustand Store。

## 架构边界

- `src/theme/themes/` 将作为独立主题包迁出。定义和资源只引用包内文件与外部依赖，通过包入口导出，并保留主题 `id`。主题注册、偏好、样式挂载与清理由宿主管理，保留按需加载。设置页不展示主题风格。
- 节日装饰随主题包提供，独立于基础主题。由主应用决定启停时间，复用[装饰插槽](src/theme/slots.tsx)统一挂载。业务页和子应用不判断节日日期、不重复挂载特效。
- 主应用统一管理布局、登录会话、顶层导航和主题偏好。为子应用预留 `/apps/<appId>/*`，接入时按需传递用户信息、导航能力和主题变量，不共享内部 Store 或刷新令牌。首个应用接入前不引入微前端框架。

## 页面接入

- 标准分页列表优先使用 `src/components/PageTable/`，沿用现有分页和刷新机制。筛选布局放在页面顶层，使用 `src/components/SearchForm.tsx`。
- 单元格文本缩略在列 `render` 里用 [EllipsisTooltip](src/components/EllipsisTooltip.tsx) 包裹，并设置 `ellipsis: { showTitle: false }`。不要使用省略后的默认 `title`，也不要在 `PageTable` 里统一改列。内容为空时组件默认显示 `——`，其他占位通过 `empty` 传入。需要复制时传 `copyable`，空值不显示复制按钮。不需要缩略的空字符串用 [EmptyText](src/components/EmptyText.tsx)，空值同样默认显示 `——`，其他占位通过 `empty` 传入。
- 新增受控页面时核对 `src/router/menus.ts` 和 `src/router/routes.tsx`。页面访问按用户菜单路径判断，操作显隐使用 `src/components/Permission.tsx` 和权限码。不要将受控页面加入本地免裁剪菜单。

## 验证

用 `pnpm dev:mock` 在 `127.0.0.1:5174` 独立验收前端。演示管理员 `13800000001`、只读用户 `13800000002`，密码填任意非空模拟值。重启重置数据，启动前设置 `VITE_MOCK_EMPTY=1` 可验收初始化流程。Mock 验证不代表真实后端联调通过。

前端代码变更后，在仓库根目录执行 `pnpm lint` 和 `pnpm build`，再验证受影响的页面流程。
