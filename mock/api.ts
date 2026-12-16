import { menus } from '@/router/menus'
import { MenuType, type Menu } from '@/types/menu'
import type { Role, RolePageQuery } from '@/types/role'
import type { User, UserPageQuery } from '@/types/user'
import type { PageRequest } from '@/types/http'

// 只在 Vite 的 mock 模式加载。数据在当前开发进程内共享，重启即重置。
const created = '2026-01-01 09:00:00'
let sequence = 1000000000000000000n
const nextId = () => String(++sequence)
const adminId = nextId()
const readerId = nextId()
function flatten(tree: Menu[]): Menu[] {
  return tree.flatMap(menu => [menu, ...flatten(menu.children ?? [])])
}

const permissions: Record<string, string[]> = {
  'user:get': ['POST /user/page'],
  'user:create': ['POST /user'],
  'user:update': ['PUT /user', 'POST /user/switch', 'PUT /user/profile'],
  'user:delete': ['DELETE /user', 'DELETE /user/bulk'],
  'role:get': ['POST /role/page', 'GET /role/selector'],
  'role:create': ['POST /role'],
  'role:update': ['PUT /role', 'POST /role/switch', 'PUT /role/menu'],
  'role:delete': ['DELETE /role', 'DELETE /role/bulk'],
}

function selectedMenus(ids: string[], tree: Menu[] = menus): Menu[] {
  return tree.filter(item => ids.includes(item.id)).map(item => ({
    ...item,
    children: item.children && selectedMenus(ids, item.children),
  }))
}

const roles: Role[] = [
  { id: adminId, name: '管理员', code: 'admin', description: '全部权限', status: 1, created_at: created, menus },
  {
    id: readerId, name: '访客', code: 'reader', description: '只读用户和角色列表', status: 1, created_at: created,
    menus: selectedMenus(['system', 'system-users', 'system-users-get', 'system-roles', 'system-roles-get']),
  },
]

type Account = Omit<User, 'roles' | 'menus' | 'permission_codes'>
function account(phone: string, nickname: string, role_ids: string[]): Account {
  return { id: nextId(), phone, nickname, role_ids, avatar: '', founder: 0, status: 1, created_at: created }
}

const users: Account[] = []
function initialize(phone: string, nickname: string) {
  const founder = account(phone, nickname, [adminId])
  founder.founder = 1
  users.push(founder, account('13800000002', '只读用户', [readerId]))
  for (let i = 3; i <= 26; i++) {
    const item = account(String(13800000000 + i), '示例用户 ' + i, i % 3 ? [readerId] : [])
    if (i === 3) item.nickname = '跨部门协作与客户服务中心的长昵称演示用户'
    if (i === 4) item.role_ids = [adminId, readerId]
    if (i % 5 === 0) item.status = 0
    users.push(item)
  }
  return founder
}
if (import.meta.env.VITE_MOCK_EMPTY !== '1') initialize('13800000001', '演示管理员')

function founderDto({ id, nickname, phone, avatar }: Account) {
  return { id, nickname, phone, extra: avatar ? { avatar } : {} }
}

function userDto(user: Account): User {
  const assigned = roles.filter(r => user.role_ids.includes(r.id))
  const ids = new Set(assigned.filter(r => r.status).flatMap(r => flatten(r.menus).map(m => m.id)))
  const visible = flatten(menus).filter(m => ids.has(m.id))
  return {
    ...user,
    roles: assigned.map(r => r.code),
    menus: visible.map(({ name, type, path, sort }) => ({ name, type, path, sort })),
    permission_codes: visible.filter(m => m.type === MenuType.Button)
      .map(m => m.path.replace(/^\/system\/(user|role)s\//, '$1:')),
  }
}

function page<T>(list: T[], { current, size }: PageRequest) {
  const end = current * size
  return { current, size, total: list.length, records: list.slice(end - size, end), hasMore: end < list.length }
}

const avatars = new Map<string, { hash: string; image: string }>()
const sessions = new Map<string, { id: string; refresh: string }>()
function login(id: string) {
  const token = crypto.randomUUID()
  const refresh = crypto.randomUUID()
  sessions.set(token, { id, refresh })
  return { token, refresh_token: refresh }
}

export async function handle(req: Request) {
  const route = req.method + ' ' + new URL(req.url).pathname
  function reply(data: unknown = null, message = '', status = 200) {
    return Response.json({ code: message ? 1 : 0, message, data }, { status })
  }
  const fail = (message: string, status = 200) => reply(null, message, status)
  const body = req.body && route !== 'POST /file/chunk' ? await req.json() : {}
  const founder = users.find(u => u.founder)
  if (route === 'GET /init/status') return reply(founder ? 1 : 0)
  if (route === 'POST /init') {
    if (founder) return fail('已完成初始化')
    return reply(founderDto(initialize(body.phone, body.nickname)))
  }
  if (route === 'POST /login') {
    const user = users.find(u => u.phone === body.phone)
    if (!user?.status || !body.password) return fail('账号不存在或已禁用')
    return reply({ ...login(user.id), user: userDto(user) })
  }

  const refresh = route === 'POST /refresh/token'
  const token = refresh ? body.token : req.headers.get('authorization')?.replace(/^Bearer /, '')
  const session = sessions.get(token)
  const current = users.find(u => u.id === session?.id)
  if (!current?.status || !session) return fail('请重新登录', 401)
  if (refresh) {
    if (session.refresh !== body.refresh_token) return fail('刷新失败', 401)
    sessions.delete(token)
    return reply(login(current.id))
  }
  if (route === 'POST /logout') {
    sessions.delete(token)
    return reply()
  }
  if (route === 'GET /user/current') return reply(userDto(current))
  if (route === 'GET /menu/tree') return reply(menus)
  if (route === 'PUT /user/password') {
    if (body.new_password !== body.confirm_password) return fail('两次密码不一致')
    sessions.delete(token)
    return reply()
  }

  const required = Object.keys(permissions).find(code => permissions[code].includes(route))
  if (required && !userDto(current).permission_codes.includes(required)) return fail('无权访问', 403)

  switch (route) {
    // 当前头像上限与分片大小均为 2 MB，只模拟单片图片，不写磁盘。
    case 'POST /file/chunk/init':
      if (body.total !== 1) return fail('Mock 仅支持单片头像')
      return reply({ hash: body.hash, uploaded: [] })
    case 'POST /file/chunk': {
      const form = await req.formData()
      const file = form.get('file')
      if (!file || typeof file === 'string') return fail('缺少头像')
      const bytes = new Uint8Array(await file.arrayBuffer())
      let binary = ''
      for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
      avatars.set(current.id, { hash: String(form.get('hash')), image: btoa(binary) })
      return reply()
    }
    case 'POST /file/chunk/merge': {
      const image = avatars.get(current.id)
      if (!image || image.hash !== body.hash) return fail('缺少头像')
      const ext = body.orig_name.split('.').pop().toLowerCase()
      const format = ['png', 'webp', 'gif'].includes(ext) ? ext : 'jpeg'
      current.avatar = 'data:image/' + format + ';base64,' + image.image
      avatars.delete(current.id)
      return reply({
        id: nextId(), name: body.orig_name, orig_name: body.orig_name, mode: body.mode,
        path: current.avatar, size: body.size, ext,
      })
    }
    case 'POST /user/page': {
      const q: UserPageQuery = body.input ?? {}
      return reply(page(users.filter(u =>
        u.nickname.includes(q.nickname ?? '') && u.phone.includes(q.phone ?? '') &&
        (q.status == null || q.status === u.status) &&
        (!q.roles?.length || q.roles.some(id => u.role_ids.includes(id))),
      ).map(userDto), body))
    }
    case 'POST /role/page': {
      const q: RolePageQuery = body.input ?? {}
      return reply(page(roles.filter(r =>
        r.name.includes(q.name ?? '') && r.code.includes(q.code ?? '') &&
        (q.status == null || q.status === r.status),
      ), body))
    }
    case 'GET /role/selector':
      return reply(roles.filter(r => r.status).map(r => ({ value: r.id, label: r.name })))
    case 'PUT /user/profile':
    case 'POST /user': {
      const profile = route === 'PUT /user/profile'
      if (users.some(u => u.phone === body.phone && (!profile || u !== current))) return fail('手机号已存在')
      if (profile) {
        Object.assign(current, { phone: body.phone, nickname: body.nickname })
        return reply(userDto(current))
      }
      const user = account(body.phone, body.nickname, body.roles ?? [])
      users.unshift(user)
      return reply(userDto(user))
    }
    case 'PUT /user':
    case 'POST /user/switch': {
      const user = users.find(u => u.id === body.id)
      if (!user || user.founder) return fail('不能修改此用户')
      if (route === 'PUT /user') {
        if (users.some(u => u.phone === body.phone && u.id !== user.id)) return fail('手机号已存在')
        user.nickname = body.nickname
        user.phone = body.phone
        user.role_ids = body.roles ?? []
      } else user.status = body.status
      return reply()
    }
    case 'POST /role': {
      if (roles.some(r => r.code === body.code)) return fail('角色编码已存在')
      const role: Role = {
        id: nextId(), code: body.code, name: body.name, description: body.description ?? '',
        status: 1, created_at: created, menus: [],
      }
      roles.unshift(role)
      return reply(role)
    }
    case 'PUT /role':
    case 'PUT /role/menu':
    case 'POST /role/switch': {
      const role = roles.find(r => r.id === body.id)
      if (!role || role.id === adminId) return fail('不能修改此角色')
      if (route === 'PUT /role/menu') role.menus = selectedMenus(body.menu_ids)
      else if (route === 'POST /role/switch') role.status = body.status
      else Object.assign(role, { name: body.name, description: body.description ?? '' })
      return reply()
    }
    case 'DELETE /user':
    case 'DELETE /user/bulk':
    case 'DELETE /role':
    case 'DELETE /role/bulk': {
      const ids: string[] = body.ids ?? [body.id]
      const deletingRole = route.startsWith('DELETE /role')
      if (deletingRole ? ids.includes(adminId) : founder && ids.includes(founder.id)) return fail('不能删除该项')
      const list = deletingRole ? roles : users
      for (const id of ids) {
        const index = list.findIndex(item => item.id === id)
        if (index !== -1) list.splice(index, 1)
      }
      if (deletingRole) {
        for (const user of users) user.role_ids = user.role_ids.filter(id => !ids.includes(id))
      }
      return reply()
    }
    default:
      return fail('未模拟的接口 ' + route, 404)
  }
}
