import { Button, Form, Input, Modal } from 'antd'
import { useState } from 'react'
import { Permission } from '@/components/Permission'
import { useMessage } from '@/hooks/useMessage'
import { updatePassword } from '@/services/user'
import { readApiError } from '@/types/http'
import type { UserPasswordRequest } from '@/types/user'

/** 账号密码的修改操作。 */
export function PasswordModify() {
  const message = useMessage()
  const [form] = Form.useForm<UserPasswordRequest>()
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(values: UserPasswordRequest) {
    setSubmitting(true)
    try {
      const payload = await updatePassword(values)
      message(payload.type, payload.message)
      setOpen(false)
    } catch (err) {
      const failed = readApiError(err, "修改密码失败")
      message(failed.type, failed.message)
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Permission code="user:update">
        <Button type="link" className="p-0" onClick={() => setOpen(true)}>
          {"修改"}
        </Button>
      </Permission>
      <Modal
        title={"修改密码"}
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
        <Form form={form} layout="vertical" requiredMark={false}>
          <Form.Item name="old_password" label={"旧密码"} rules={[{ required: true, message: "请输入旧密码" }]}>
            <Input.Password placeholder={"请输入"} maxLength={64} />
          </Form.Item>
          <Form.Item
            name="new_password"
            label={"新密码"}
            rules={[
              { required: true, message: "请输入新密码" },
              { max: 64, message: "密码不能超过64个字符" },
            ]}
          >
            <Input.Password placeholder={"请输入"} maxLength={64} />
          </Form.Item>
          <Form.Item
            name="confirm_password"
            label={"确认密码"}
            dependencies={['new_password']}
            rules={[
              { required: true, message: "请再次输入新密码" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('new_password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error("两次输入的密码不一致"))
                },
              }),
            ]}
          >
            <Input.Password placeholder={"请输入"} maxLength={64} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
