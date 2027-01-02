import { menus } from "@/router/menus";
import { englishLetterPattern } from "@/constants/regex";
import { Founder } from "@/constants/enums/founder";
import { UploadType } from "@/constants/enums/upload";
import { MenuType, type Menu } from "@/types/menu";
import type { Role, RoleOwner, RolePageQuery } from "@/types/role";
import type { User, UserPageQuery } from "@/types/user";
import type { LoginLog, LoginLogPageQuery } from "@/types/loginLog";
import type { OperationLog, OperationLogPageQuery } from "@/types/operationLog";
import type { PageRequest } from "@/types/http";
import { LoginStatus } from "@/constants/enums/loginStatus";
import { OperationStatus } from "@/constants/enums/operationStatus";

// 只在 Vite 的 mock 模式加载。数据在当前开发进程内共享，重启即重置。
let sequence = 1000000000000000000n;
const nextId = () => String(++sequence);
const adminId = nextId();
const readerId = nextId();
const operatorId = nextId();
const auditorId = nextId();
const archivedId = nextId();

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function formatDateTime(date: Date) {
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

function daysAgo(days: number, hour = 9, minute = 0) {
  const date = new Date(2026, 11, 16, hour, minute, 0);
  date.setDate(date.getDate() - days);
  return formatDateTime(date);
}

function flatten(tree: Menu[]): Menu[] {
  return tree.flatMap((menu) => [menu, ...flatten(menu.children ?? [])]);
}

const permissions: Record<string, string[]> = {
  "user:get": ["POST /user/page", "GET /user/selector", "GET /role/selector"],
  "user:create": ["POST /user", "GET /role/selector"],
  "user:update": ["PUT /user", "POST /user/disable", "POST /user/enable", "PUT /user/profile", "GET /role/selector"],
  "user:delete": ["DELETE /user", "DELETE /user/bulk"],
  "role:get": ["POST /role/page", "GET /role/selector", "GET /user/selector"],
  "role:create": ["POST /role"],
  "role:update": ["PUT /role", "POST /role/disable", "POST /role/enable", "PUT /role/menu"],
  "role:delete": ["DELETE /role", "DELETE /role/bulk"],
  "loginLog:get": ["POST /loginLog/page", "GET /user/selector"],
  "operationLog:get": ["POST /operationLog/page", "GET /user/selector"],
};

const operationModules: Record<string, string> = {
  "POST /user": "创建用户",
  "PUT /user": "更新用户",
  "POST /user/disable": "禁用用户",
  "POST /user/enable": "启用用户",
  "DELETE /user": "删除用户",
  "DELETE /user/bulk": "删除用户",
  "POST /role": "创建角色",
  "PUT /role": "更新角色",
  "PUT /role/menu": "更新角色",
  "POST /role/disable": "禁用角色",
  "POST /role/enable": "启用角色",
  "DELETE /role": "删除角色",
  "DELETE /role/bulk": "删除角色",
};

function selectedMenus(ids: string[], tree: Menu[] = menus): Menu[] {
  return tree
    .filter((item) => ids.includes(item.id))
    .map((item) => ({
      ...item,
      children: item.children && selectedMenus(ids, item.children),
    }));
}

const roles: Role[] = [
  {
    id: adminId,
    name: "管理员",
    code: "admin",
    description: "拥有系统全部菜单与操作权限",
    status: 1,
    builtin: Founder.Yes,
    owner_id: "0",
    owner: { id: "", nickname: "", phone: "" },
    created_at: daysAgo(90, 9, 0),
    menus,
  },
  {
    id: readerId,
    name: "访客",
    code: "reader",
    description: "只读查看用户与角色列表",
    status: 1,
    builtin: Founder.No,
    owner_id: "0",
    owner: { id: "", nickname: "", phone: "" },
    created_at: daysAgo(85, 10, 15),
    menus: selectedMenus([
      "system",
      "system-users",
      "system-users-get",
      "system-roles",
      "system-roles-get",
      "system-settings",
    ]),
  },
  {
    id: operatorId,
    name: "运营专员",
    code: "operator",
    description: "负责日常账号新增与状态维护",
    status: 1,
    builtin: Founder.No,
    owner_id: "0",
    owner: { id: "", nickname: "", phone: "" },
    created_at: daysAgo(60, 14, 30),
    menus: selectedMenus([
      "system",
      "system-users",
      "system-users-get",
      "system-users-create",
      "system-users-update",
      "system-roles",
      "system-roles-get",
      "system-settings",
    ]),
  },
  {
    id: auditorId,
    name: "审计员",
    code: "auditor",
    description: "核查账号与角色授权配置",
    status: 1,
    builtin: Founder.No,
    owner_id: "0",
    owner: { id: "", nickname: "", phone: "" },
    created_at: daysAgo(45, 11, 20),
    menus: selectedMenus([
      "system",
      "system-users",
      "system-users-get",
      "system-roles",
      "system-roles-get",
      "system-settings",
    ]),
  },
  {
    id: archivedId,
    name: "临时协作者",
    code: "temp_guest",
    description: "阶段性外包协作角色（已停用）",
    status: 0,
    builtin: Founder.No,
    owner_id: "0",
    owner: { id: "", nickname: "", phone: "" },
    created_at: daysAgo(30, 16, 45),
    menus: selectedMenus(["system", "system-users", "system-users-get"]),
  },
];

const sampleNames = [
  "林清",
  "周墨",
  "沈安",
  "陆遥",
  "苏晴",
  "顾言",
  "程锦",
  "许诺",
  "唐宁",
  "宋词",
  "韩雪",
  "谢宇",
  "叶晨",
  "乔木",
  "方舟",
  "秦川",
  "江枫",
  "何安",
  "魏然",
  "白露",
  "夏至",
  "秋实",
  "冬青",
  "知行",
];

type Account = Omit<User, "roles" | "menus" | "permission_codes" | "extra"> & {
  avatar: string;
};
function account(
  phone: string,
  nickname: string,
  role_ids: string[],
  created_at = formatDateTime(new Date()),
  status: Account["status"] = 1,
): Account {
  return {
    id: nextId(),
    phone,
    nickname,
    role_ids,
    avatar: "",
    parent_id: "0",
    level: 1,
    path: "/1/",
    status,
    created_at,
  };
}

function attachChild(user: Account, parent: Account) {
  pathNo += 1;
  user.parent_id = parent.id;
  user.level = parent.level + 1;
  user.path = `${parent.path}${pathNo}/`;
  return user;
}

const users: Account[] = [];
let pathNo = 1;
function initialize(phone: string, nickname: string) {
  const founder = account(phone, nickname, [adminId], daysAgo(90, 9, 0));
  founder.parent_id = "0";
  founder.level = 1;
  founder.path = "/1/";
  users.push(founder);
  for (const role of roles) role.owner_id = founder.id;

  const usedPhones = new Set([phone]);
  if (!usedPhones.has("13800000002")) {
    users.push(
      attachChild(
        account("13800000002", "只读用户", [readerId], daysAgo(85, 10, 30)),
        founder,
      ),
    );
    usedPhones.add("13800000002");
  }

  sampleNames.forEach((name, idx) => {
    const seq = idx + 3;
    const samplePhone = String(13800000000 + seq);
    if (usedPhones.has(samplePhone)) return;
    usedPhones.add(samplePhone);

    const roleIds =
      seq === 3
        ? [adminId, operatorId]
        : seq % 4 === 0
          ? [operatorId]
          : seq % 4 === 1
            ? [auditorId]
            : seq % 4 === 2
              ? [readerId]
              : [readerId, auditorId];
    const status = seq % 6 === 0 ? 0 : 1;
    users.push(
      attachChild(
        account(
          samplePhone,
          name,
          roleIds,
          daysAgo(80 - idx * 3, 9 + (idx % 9), (idx * 7) % 60),
          status,
        ),
        founder,
      ),
    );
  });
  return founder;
}
if (import.meta.env.VITE_MOCK_EMPTY !== "1")
  initialize("13800000001", "演示管理员");

function founderDto({ id, nickname, phone, avatar }: Account) {
  return { id, nickname, phone, extra: avatar ? { avatar } : {} };
}

function roleOwner(ownerId: string): RoleOwner {
  const user = users.find((item) => item.id === ownerId);
  return user
    ? { id: user.id, nickname: user.nickname, phone: user.phone }
    : { id: "", nickname: "", phone: "" };
}

function roleDto(role: Role): Role {
  return { ...role, menus: flatten(role.menus), owner: roleOwner(role.owner_id) };
}

function assignableMenus(user: Account): Menu[] {
  const ids = new Set(
    roles
      .filter((role) => user.role_ids.includes(role.id) && role.status)
      .flatMap((role) => flatten(role.menus).map((menu) => menu.id)),
  );
  const filterTree = (tree: Menu[]): Menu[] =>
    tree.flatMap((item) => {
      const children = item.children ? filterTree(item.children) : undefined;
      if (!ids.has(item.id) && !children?.length) return [];
      return [{ ...item, children }];
    });
  return filterTree(menus);
}

function userDto(user: Account): User {
  const assigned = roles.filter((r) => user.role_ids.includes(r.id));
  const ids = new Set(
    assigned
      .filter((r) => r.status)
      .flatMap((r) => flatten(r.menus).map((m) => m.id)),
  );
  const visible = flatten(menus).filter((m) => ids.has(m.id));
  const { avatar, ...rest } = user;
  return {
    ...rest,
    extra: avatar ? { avatar } : {},
    roles: assigned.map((r) => r.code),
    menus: visible.map(({ name, type, path, sort }) => ({
      name,
      type,
      path,
      sort,
    })),
    permission_codes: visible
      .filter((m) => m.type === MenuType.Button)
      .map((m) =>
        m.path === "/log/loginLogs/get"
          ? "loginLog:get"
          : m.path === "/log/operationLogs/get"
            ? "operationLog:get"
            : m.path.replace(/^\/system\/(user|role)s\//, "$1:"),
      ),
  };
}

function page<T>(list: T[], { current, size }: PageRequest) {
  const end = current * size;
  return {
    current,
    size,
    total: list.length,
    records: list.slice(end - size, end),
    hasMore: end < list.length,
  };
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}

const uploads = new Map<
  string,
  { total: number; chunks: Map<number, Uint8Array> }
>();
const sessions = new Map<string, { id: string; refresh: string }>();
const loginLogs: LoginLog[] = [];
const operationLogs: OperationLog[] = [];

function loginOS(ua: string) {
  if (ua.includes("Android")) return "Android";
  if (ua.includes("iPhone") || ua.includes("iPad")) return "iOS";
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Mac OS") || ua.includes("Macintosh")) return "macOS";
  if (ua.includes("Linux")) return "Linux";
  return "";
}

function writeLoginLog(
  req: Request,
  account: string,
  status: LoginStatus,
  message: string,
) {
  const user = users.find((item) => item.phone === account);
  if (!user) return;
  loginLogs.unshift({
    id: nextId(),
    owner_id: user.id,
    account,
    ip: "127.0.0.1",
    location: "",
    os: loginOS(req.headers.get("user-agent") ?? ""),
    status,
    message,
    created_at: formatDateTime(new Date()),
  });
}

function writeOperationLog(
  operator: Account,
  module: string,
  status: OperationStatus,
) {
  operationLogs.unshift({
    id: nextId(),
    owner_id: operator.id,
    nickname: operator.nickname,
    module,
    ip: "127.0.0.1",
    location: "",
    status,
    created_at: formatDateTime(new Date()),
  });
}

function login(id: string) {
  const token = crypto.randomUUID();
  const refresh = crypto.randomUUID();
  sessions.set(token, { id, refresh });
  return { token, refresh_token: refresh };
}

export async function handle(req: Request) {
  const url = new URL(req.url);
  const route = req.method + " " + url.pathname;
  let operator: Account | undefined;
  function reply(data: unknown = null, message = "", status = 200) {
    const failed = Boolean(message) || status !== 200;
    const module = operationModules[route];
    if (operator && module) {
      writeOperationLog(
        operator,
        module,
        failed ? OperationStatus.Failed : OperationStatus.Success,
      );
    }
    return Response.json(
      {
        code: failed ? -1 : 0,
        type: failed ? 3 : 1,
        message: message || "success",
        data,
      },
      { status },
    );
  }
  const fail = (message: string, status = 200) => reply(null, message, status);
  const body = req.body && route !== "POST /file/chunk" ? await req.json() : {};
  const founder = users.find((u) => u.parent_id === "0");
  if (route === "GET /init/status") return reply(founder ? Founder.Yes : Founder.No);
  if (route === "POST /init") {
    if (founder) return fail("已完成初始化");
    return reply(founderDto(initialize(body.phone, body.nickname)));
  }
  if (route === "POST /login") {
    const user = users.find((u) => u.phone === body.phone);
    if (!user?.status || !body.password) {
      writeLoginLog(req, body.phone ?? "", LoginStatus.Failed, "账号不存在或已禁用");
      return fail("账号不存在或已禁用");
    }
    writeLoginLog(req, body.phone, LoginStatus.Success, "success");
    return reply({ ...login(user.id), user: userDto(user) });
  }

  const refresh = route === "POST /refresh/token";
  const token = refresh
    ? body.token
    : req.headers.get("authorization")?.replace(/^Bearer /, "");
  const session = sessions.get(token);
  const current = users.find((u) => u.id === session?.id);
  if (!current?.status || !session) return fail("请重新登录", 401);
  operator = current;
  if (refresh) {
    if (session.refresh !== body.refresh_token) return fail("刷新失败", 401);
    sessions.delete(token);
    return reply(login(current.id));
  }
  if (route === "POST /logout") {
    sessions.delete(token);
    return reply();
  }
  if (route === "GET /user/current") return reply(userDto(current));
  if (route === "GET /menu/tree") return reply(assignableMenus(current));
  if (route === "PUT /user/password") {
    if (!body.old_password) return fail("请输入旧密码");
    if (body.new_password !== body.confirm_password)
      return fail("两次密码不一致");
    sessions.delete(token);
    return reply();
  }

  const required = Object.keys(permissions).filter((code) =>
    permissions[code].includes(route),
  );
  if (
    required.length &&
    !required.some((code) => userDto(current).permission_codes.includes(code))
  )
    return fail("无权访问", 403);

  if (req.method === "GET" && url.pathname.startsWith("/file/chunk/")) {
    const hash = decodeURIComponent(url.pathname.slice("/file/chunk/".length));
    const entry = uploads.get(hash);
    return reply({
      hash,
      uploaded: entry ? [...entry.chunks.keys()].sort((a, b) => a - b) : [],
    });
  }

  switch (route) {
    case "POST /file/chunk/init": {
      const existing = uploads.get(body.hash);
      if (!existing) {
        uploads.set(body.hash, { total: body.total, chunks: new Map() });
      }
      const uploaded = existing
        ? [...existing.chunks.keys()].sort((a, b) => a - b)
        : [];
      return reply({ hash: body.hash, uploaded });
    }
    case "POST /file/chunk": {
      const form = await req.formData();
      const file = form.get("file");
      const hash = String(form.get("hash") ?? "");
      const index = Number(form.get("index") ?? 0);
      const total = Number(form.get("total") ?? 1);
      if (!file || typeof file === "string" || !hash)
        return fail("缺少分片文件");
      let entry = uploads.get(hash);
      if (!entry) {
        entry = { total, chunks: new Map() };
        uploads.set(hash, entry);
      }
      entry.chunks.set(index, new Uint8Array(await file.arrayBuffer()));
      return reply();
    }
    case "POST /file/chunk/merge": {
      const entry = uploads.get(body.hash);
      if (!entry || entry.chunks.size < body.total) return fail("缺少上传分片");
      if (body.type !== UploadType.Local) return fail("上传类型不合法");
      const ordered = Array.from(
        { length: body.total },
        (_, index) => entry.chunks.get(index)!,
      );
      const totalBytes = ordered.reduce(
        (sum, part) => sum + part.byteLength,
        0,
      );
      const merged = new Uint8Array(totalBytes);
      let offset = 0;
      for (const part of ordered) {
        merged.set(part, offset);
        offset += part.byteLength;
      }
      uploads.delete(body.hash);
      const ext =
        String(body.orig_name ?? "")
          .split(".")
          .pop()
          ?.toLowerCase() ?? "bin";
      let filePath = `/__mock/files/${body.hash}.${ext}`;
      if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) {
        const format = ["png", "webp", "gif"].includes(ext) ? ext : "jpeg";
        filePath = "data:image/" + format + ";base64," + bytesToBase64(merged);
      }
      return reply({
        id: nextId(),
        name: body.orig_name,
        orig_name: body.orig_name,
        path: filePath,
        size: body.size,
        ext,
      });
    }
    case "POST /user/page": {
      const q: UserPageQuery = body.input ?? {};
      return reply(
        page(
          users
            .filter(
              (u) =>
                u.path.startsWith(current.path) &&
                u.nickname.includes(q.nickname ?? "") &&
                u.phone.includes(q.phone ?? "") &&
                (q.status == null || q.status === u.status) &&
                (!q.roles?.length ||
                  q.roles.some((id) => u.role_ids.includes(id))),
            )
            .map((u) => ({ ...userDto(u), extra: {}, menus: [], permission_codes: [] })),
          body,
        ),
      );
    }
    case "POST /operationLog/page": {
      const q: OperationLogPageQuery = body.input ?? {};
      const scopeIds = new Set(
        users
          .filter((user) => user.path.startsWith(current.path))
          .map((user) => user.id),
      );
      return reply(
        page(
          operationLogs.filter(
            (item) =>
              scopeIds.has(item.owner_id) &&
              (!q.owner_id || item.owner_id === q.owner_id),
          ),
          body,
        ),
      );
    }
    case "POST /loginLog/page": {
      const q: LoginLogPageQuery = body.input ?? {};
      const scopeIds = new Set(
        users
          .filter((user) => user.path.startsWith(current.path))
          .map((user) => user.id),
      );
      return reply(
        page(
          loginLogs.filter(
            (item) =>
              scopeIds.has(item.owner_id) &&
              (!q.owner_id || item.owner_id === q.owner_id),
          ),
          body,
        ),
      );
    }
    case "POST /role/page": {
      const q: RolePageQuery = body.input ?? {};
      const ownerIds = new Set(
        users
          .filter((user) => user.path.startsWith(current.path))
          .map((user) => user.id),
      );
      return reply(
        page(
          roles
            .filter(
              (r) =>
                ownerIds.has(r.owner_id) &&
                r.name.includes(q.name ?? "") &&
                r.code.includes(q.code ?? "") &&
                (!q.owner_id || r.owner_id === q.owner_id) &&
                (q.status == null || q.status === r.status),
            )
            .map(roleDto),
          body,
        ),
      );
    }
    case "GET /role/selector":
      return reply(
        roles
          .filter((r) => r.status && r.owner_id === current.id)
          .map((r) => ({ value: r.id, label: r.name })),
      );
    case "GET /user/selector":
      return reply(
        users
          .filter((u) => u.path.startsWith(current.path) && u.status)
          .sort((a, b) => b.created_at.localeCompare(a.created_at))
          .map((u) => ({ value: u.id, label: u.nickname })),
      );
    case "PUT /user/profile":
    case "POST /user": {
      const profile = route === "PUT /user/profile";
      if (
        users.some((u) => u.phone === body.phone && (!profile || u !== current))
      )
        return fail("手机号已存在");
      if (profile) {
        Object.assign(current, { phone: body.phone, nickname: body.nickname });
        if (typeof body.extra?.avatar === "string" && body.extra.avatar) {
          current.avatar = body.extra.avatar;
        }
        return reply(userDto(current));
      }
      const user = attachChild(
        account(body.phone, body.nickname, body.roles ?? []),
        current,
      );
      users.unshift(user);
      return reply(userDto(user));
    }
    case "PUT /user": {
      const user = users.find((u) => u.id === body.id);
      if (!user) return fail("用户不存在");
      if (current.parent_id !== "0" && !user.path.startsWith(current.path))
        return fail("用户不存在");
      if (user.parent_id === "0" && user.id !== current.id)
        return fail("不能编辑根用户");
      if (user.phone !== body.phone) return fail("手机号已存在");
      user.nickname = body.nickname;
      user.role_ids = body.roles ?? [];
      return reply(userDto(user));
    }
    case "POST /user/disable":
    case "POST /user/enable": {
      const user = users.find((u) => u.id === body.id);
      if (!user) return fail("用户不存在");
      if (current.parent_id !== "0" && !user.path.startsWith(current.path))
        return fail("用户不存在");
      if (route === "POST /user/disable" && user.parent_id === "0")
        return fail("不能禁用根用户");
      user.status = route === "POST /user/enable" ? 1 : 0;
      return reply();
    }
    case "POST /role": {
      if (!englishLetterPattern.test(body.code ?? ""))
        return fail("角色编码必须是英文");
      if (roles.some((r) => r.code === body.code && r.owner_id === current.id))
        return fail("角色编码已存在");
      const role: Role = {
        id: nextId(),
        code: body.code,
        name: body.name,
        description: body.description ?? "",
        status: 1,
        builtin: Founder.No,
        owner_id: current.id,
        owner: { id: current.id, nickname: current.nickname, phone: current.phone },
        created_at: formatDateTime(new Date()),
        menus: [],
      };
      roles.unshift(role);
      return reply(roleDto(role));
    }
    case "PUT /role":
    case "PUT /role/menu": {
      const role = roles.find((r) => r.id === body.id);
      if (!role || role.builtin === Founder.Yes) return fail("不能修改此角色");
      if (route === "PUT /role/menu") role.menus = selectedMenus(body.menu_ids);
      else
        Object.assign(role, {
          name: body.name,
          description: body.description ?? "",
        });
      return reply();
    }
    case "POST /role/disable":
    case "POST /role/enable": {
      const role = roles.find((r) => r.id === body.id);
      if (!role) return fail("角色不存在");
      if (route === "POST /role/disable" && role.builtin === Founder.Yes)
        return fail("不能禁用系统默认角色");
      role.status = route === "POST /role/enable" ? 1 : 0;
      return reply();
    }
    case "DELETE /user":
    case "DELETE /user/bulk":
    case "DELETE /role":
    case "DELETE /role/bulk": {
      const ids: string[] = body.ids ?? [body.id];
      const deletingRole = route.startsWith("DELETE /role");
      if (
        deletingRole
          ? roles.some((role) => ids.includes(role.id) && role.builtin === Founder.Yes)
          : founder && ids.includes(founder.id)
      )
        return fail(deletingRole ? "不能删除该项" : "不能删除根用户");
      if (!deletingRole) {
        for (const id of ids) {
          const user = users.find((item) => item.id === id);
          if (!user) return fail("用户不存在");
          if (current.parent_id !== "0" && !user.path.startsWith(current.path))
            return fail("用户不存在");
          if (
            users.some(
              (item) => item.parent_id === id && !ids.includes(item.id),
            )
          )
            return fail("请先删除下级用户");
        }
      }
      const list = deletingRole ? roles : users;
      for (const id of ids) {
        const index = list.findIndex((item) => item.id === id);
        if (index !== -1) list.splice(index, 1);
      }
      if (deletingRole) {
        for (const user of users)
          user.role_ids = user.role_ids.filter((id) => !ids.includes(id));
      }
      return reply();
    }
    default:
      return fail("未模拟的接口 " + route, 404);
  }
}
