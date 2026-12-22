import { Button, Form, Input, Modal, Select } from 'antd'
import { useState } from 'react'
import { Permission } from '@/components/Permission'
import { chinesePhonePattern } from '@/constants/regex'
import { useMessage } from '@/hooks/useMessage'
import { useRoleOptions } from '../useRoleOptions'
import { createUser } from '@/services/user'
import { readApiError } from '@/types/http'
import type { UserCreateRequest } from '@/types/user'

/** 表格工具栏：创建用户。 */
export function UserCreateAction({ onCreated }: { onCreated: () => void }) {
  const message = useMessage()
  const [form] = Form.useForm<UserCreateRequest>()
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const roles = useRoleOptions(open)

  async function onSubmit(values: UserCreateRequest) {
    setSubmitting(true)
    try {
      const payload = await createUser({
        phone: values.phone,
        nickname: values.nickname,
        roles: values.roles,
      })
      message(payload.type, payload.message)
      form.resetFields()
      onCreated()
      setOpen(false)
    } catch (err) {
      const failed = readApiError(err, "创建用户失败")
      message(failed.type, failed.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Permission code="user:create">
        <Button type="primary" onClick={() => setOpen(true)}>
          {"创建用户"}
        </Button>
      </Permission>
      <Modal
        title={"创建用户"}
        open={open}
        confirmLoading={submitting}
        destroyOnHidden
        onCancel={() => setOpen(false)}
        afterClose={() => form.resetFields()}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" requiredMark={false} onFinish={onSubmit}>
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
