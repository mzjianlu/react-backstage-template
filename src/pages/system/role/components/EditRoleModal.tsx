import { Button, Form, Input, Modal } from 'antd'
import { useEffect, useState } from 'react'
import { Permission } from '@/components/Permission'
import { Founder } from '@/constants/enums'
import { useMessage } from '@/hooks/useMessage'
import type { Role } from '@/types/role'
import { updateRole } from '@/services/role'
import { readApiError } from '@/types/http'

/** 行操作：编辑角色。 */
export function RoleEditOperation({ role, onUpdated }: { role: Role; onUpdated: () => void }) {
  const message = useMessage()
  const [form] = Form.useForm<{ name: string; code: string; description?: string }>()
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    form.setFieldsValue({
      name: role.name,
      code: role.code,
      description: role.description,
    })
  }, [form, open, role])

  async function onSubmit(values: { name: string; description?: string }) {
    setSubmitting(true)
    try {
      const payload = await updateRole({
        id: role.id,
        name: values.name,
        description: values.description,
      })
      message(payload.type, payload.message)
      onUpdated()
      setOpen(false)
    } catch (err) {
      const failed = readApiError(err, "更新角色失败")
      message(failed.type, failed.message)
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Permission code="role:update">
        <Button type="link" className="p-0" disabled={role.builtin === Founder.Yes} onClick={() => setOpen(true)}>
          {"编辑"}
        </Button>
      </Permission>
      <Modal
        title={"编辑角色"}
        open={open}
        confirmLoading={submitting}
        destroyOnHidden
        onCancel={() => setOpen(false)}
        afterClose={() => form.resetFields()}
        onOk={async () => {
          const values = await form.validateFields()
          await onSubmit(values)
        }}
      >
        <Form form={form} layout="vertical" requiredMark={false} onFinish={onSubmit}>
          <Form.Item name="name" label={"角色名称"} rules={[{ required: true, message: "请输入角色名称" }]}>
            <Input placeholder={"请输入"} maxLength={64} allowClear />
          </Form.Item>
          <Form.Item name="code" label={"角色编码"}>
            <Input disabled />
          </Form.Item>
          <Form.Item name="description" label={"描述"}>
            <Input.TextArea placeholder={"请输入"} maxLength={255} rows={3} allowClear />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
