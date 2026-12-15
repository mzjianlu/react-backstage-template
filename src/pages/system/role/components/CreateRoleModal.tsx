import { App, Button, Form, Input, Modal } from 'antd'
import { useState } from 'react'
import { Permission } from '@/components/Permission'
import { createRole } from '@/services/role'
import type { RoleCreateRequest } from '@/types/role'

/** 表格工具栏：创建角色。 */
export function RoleCreateAction({ onCreated }: { onCreated: () => void }) {
  const { message } = App.useApp()
  const [form] = Form.useForm<RoleCreateRequest>()
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(values: RoleCreateRequest) {
    setSubmitting(true)
    try {
      await createRole({
        name: values.name,
        code: values.code,
        description: values.description,
      })
      message.success("创建成功")
      form.resetFields()
      onCreated()
      setOpen(false)
    } catch (err) {
      message.error(err instanceof Error ? err.message : "创建角色失败")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Permission code="role:create">
        <Button type="primary" onClick={() => setOpen(true)}>
          {"创建角色"}
        </Button>
      </Permission>
      <Modal
        title={"创建角色"}
        open={open}
        confirmLoading={submitting}
        destroyOnHidden
        onCancel={() => setOpen(false)}
        afterClose={() => form.resetFields()}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" requiredMark={false} onFinish={onSubmit}>
          <Form.Item name="name" label={"角色名称"} rules={[{ required: true, message: "请输入角色名称" }]}>
            <Input placeholder={"请输入"} maxLength={64} allowClear />
          </Form.Item>
          <Form.Item name="code" label={"角色编码"} rules={[{ required: true, message: "请输入角色编码" }]}>
            <Input placeholder={"请输入"} maxLength={64} allowClear />
          </Form.Item>
          <Form.Item name="description" label={"描述"}>
            <Input.TextArea placeholder={"请输入"} maxLength={255} rows={3} allowClear />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
