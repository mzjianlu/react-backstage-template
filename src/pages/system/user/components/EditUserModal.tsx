import { Button, Form, Input, Modal, Select } from 'antd'
import { useEffect, useState } from 'react'
import { Permission } from '@/components/Permission'
import { Founder } from '@/constants/enums'
import { chinesePhonePattern } from '@/constants/regex'
import { useMessage } from '@/hooks/useMessage'
import { useRoleOptions } from '../useRoleOptions'
import { updateUser } from '@/services/user'
import { readApiError } from '@/types/http'
import type { UserUpdateRequest, User } from '@/types/user'

/** 行操作：编辑用户。 */
export function UserEditOperation({ user, onUpdated }: { user: User; onUpdated: () => void }) {
  const message = useMessage()
  const [form] = Form.useForm<Omit<UserUpdateRequest, 'id'>>()
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const roles = useRoleOptions(open)

  useEffect(() => {
    if (!open) return
    form.setFieldsValue({
      phone: user.phone,
      nickname: user.nickname,
      roles: user.role_ids,
    })
  }, [form, open, user])

  async function onSubmit(values: Omit<UserUpdateRequest, 'id'>) {
    setSubmitting(true)
    try {
      const payload = await updateUser({
        id: user.id,
        nickname: values.nickname,
        phone: values.phone,
        roles: values.roles,
      })
      message(payload.type, payload.message)
      onUpdated()
      setOpen(false)
    } catch (err) {
      const failed = readApiError(err, "更新用户失败")
      message(failed.type, failed.message)
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Permission code="user:update">
        <Button type="link" className="p-0" disabled={user.founder === Founder.Yes} onClick={() => setOpen(true)}>
          {"编辑"}
        </Button>
      </Permission>
      <Modal
        title={"编辑用户"}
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
          <Form.Item
            name="nickname"
            label={"昵称"}
            rules={[
              { required: true, message: "请输入昵称" },
              { min: 2, max: 5, message: "昵称长度为2-5个字符" },
            ]}
          >
            <Input placeholder={"请输入"} maxLength={5} allowClear />
          </Form.Item>
          <Form.Item
            name="phone"
            label={"手机号"}
            rules={[
              { required: true, message: "请输入手机号" },
              { pattern: chinesePhonePattern, message: "手机号格式不正确" },
            ]}
          >
            <Input placeholder={"请输入"} maxLength={11} allowClear />
          </Form.Item>
          <Form.Item name="roles" label={"角色"}>
            <Select
              placeholder={"请选择"}
              allowClear
              showSearch
              mode="multiple"
              optionFilterProp="label"
              options={roles}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
