import { Button, Modal, Spin, Tree } from 'antd'
import type { TreeDataNode, TreeProps } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { Permission } from '@/components/Permission'
import { Founder } from '@/constants/enums'
import { useMessage } from '@/hooks/useMessage'
import { getMenuTree } from '@/services/menu'
import type { Menu } from '@/types/menu'
import type { Role } from '@/types/role'
import { updateRoleMenus } from '@/services/role'
import { readApiError } from '@/types/http'

function toTreeData(menus: Menu[]): TreeDataNode[] {
  return menus.map((menu) => ({
    key: menu.id,
    title: menu.name,
    children: menu.children?.length ? toTreeData(menu.children) : undefined,
  }))
}

function collectKeys(nodes: TreeDataNode[]): string[] {
  const keys: string[] = []
  for (const node of nodes) {
    keys.push(String(node.key))
    if (node.children?.length) keys.push(...collectKeys(node.children))
  }
  return keys
}

/** 无子节点的菜单 ID。回显时只勾这些，避免父级进 checkedKeys 被树当成全选。 */
function leafIds(menus: Menu[]): string[] {
  const ids: string[] = []
  for (const menu of menus) {
    if (menu.children?.length) ids.push(...leafIds(menu.children))
    else ids.push(menu.id)
  }
  return ids
}

/** 已勾选叶子及其祖先，保证目录也会写入角色菜单。 */
function menuIdsWithAncestors(menus: Menu[], checked: Set<string>): string[] {
  const ids: string[] = []
  const walk = (nodes: Menu[]): boolean => {
    let hit = false
    for (const node of nodes) {
      const childHit = node.children?.length ? walk(node.children) : false
      if (checked.has(node.id) || childHit) {
        ids.push(node.id)
        hit = true
      }
    }
    return hit
  }
  walk(menus)
  return ids
}

/** 行操作：配置角色菜单。 */
export function RoleMenusOperation({ role, onSaved }: { role: Role; onSaved: () => void }) {
  const message = useMessage()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [tree, setTree] = useState<Menu[]>([])
  const [checkedKeys, setCheckedKeys] = useState<string[]>([])
  const [expandedKeys, setExpandedKeys] = useState<string[]>([])

  useEffect(() => {
    if (!open) {
      setTree([])
      setCheckedKeys([])
      setExpandedKeys([])
      return
    }

    let cancelled = false
    setLoading(true)
    getMenuTree()
      .then((payload) => {
        if (cancelled) return
        const menus = payload.data ?? []
        const saved = new Set((role.menus ?? []).map((menu) => menu.id))
        setTree(menus)
        setCheckedKeys(leafIds(menus).filter((id) => saved.has(id)))
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setTree([])
        const failed = readApiError(err, "获取菜单树失败")
        message(failed.type, failed.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [message, open, role])

  const treeData = useMemo(() => toTreeData(tree), [tree])

  useEffect(() => {
    setExpandedKeys(collectKeys(treeData))
  }, [treeData])

  const onCheck: TreeProps['onCheck'] = (keys) => {
    const checked = Array.isArray(keys) ? keys : keys.checked
    setCheckedKeys(checked.map(String))
  }

  async function onOk() {
    setSubmitting(true)
    try {
      const payload = await updateRoleMenus({
        id: role.id,
        menu_ids: menuIdsWithAncestors(tree, new Set(checkedKeys)),
      })
      message(payload.type, payload.message)
      onSaved()
      setOpen(false)
    } catch (err) {
      const failed = readApiError(err, "修改角色菜单失败")
      message(failed.type, failed.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Permission code="role:update">
        <Button type="link" className="p-0" disabled={role.builtin === Founder.Yes} onClick={() => setOpen(true)}>
          {"菜单"}
        </Button>
      </Permission>
      <Modal
        title={`菜单 · ${role.name}`}
        open={open}
        confirmLoading={submitting}
        destroyOnHidden
        onCancel={() => setOpen(false)}
        onOk={onOk}
      >
        <Spin spinning={loading}>
          <div className="max-h-96 overflow-auto">
            {treeData.length ? (
              <Tree
                checkable
                selectable={false}
                blockNode
                treeData={treeData}
                checkedKeys={checkedKeys}
                expandedKeys={expandedKeys}
                onExpand={(keys) => setExpandedKeys(keys.map(String))}
                onCheck={onCheck}
              />
            ) : (
              !loading && <div className="py-6 text-center">{"暂无菜单"}</div>
            )}
          </div>
        </Spin>
      </Modal>
    </>
  )
}
