import { localMenus } from './localMenus'
import { menus } from './menus'
import { buildMenu, buildRouter } from './routes'

/** 前端本地菜单在前。 */
const menuTree = [...localMenus, ...menus]

/** 构建结果交给应用入口和侧栏使用。 */
export const router = buildRouter(menuTree)
export const appMenu = buildMenu(menuTree)
