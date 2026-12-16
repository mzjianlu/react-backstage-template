import { CameraOutlined } from '@ant-design/icons'
import { App, Button, Form, Input } from 'antd'
import { useEffect, useState } from 'react'
import { UserAvatar } from '@/components/UserAvatar'
import { Permission } from '@/components/Permission'
import { ChunkUpload, StorageMode } from '@/components/ChunkUpload'
import { useUserStore } from '@/stores'
import { chinesePhonePattern } from '@/constants/regex'
import { getCurrentUser, updateProfile } from '@/services/user'
import type { UserProfileRequest } from '@/types/user'

const avatarAccept = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const maxAvatarBytes = 2 * 1024 * 1024

export default function BasicPage() {
  const { message } = App.useApp()
  const user = useUserStore((state) => state.user)
  const setUser = useUserStore((state) => state.setUser)
  const [form] = Form.useForm<UserProfileRequest>()
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!user) {
      return
    }
    form.setFieldsValue({
      nickname: user.nickname,
      phone: user.phone,
    })
  }, [form, user])

  async function onSubmit(values: UserProfileRequest) {
    setSubmitting(true)
    try {
      const updated = await updateProfile({
        nickname: values.nickname,
        phone: values.phone,
      })
      const current = await getCurrentUser()
      setUser({ ...updated, avatar: current.avatar })
      message.success("更新基本信息成功")
    } catch (err) {
      message.error(err instanceof Error ? err.message : "更新基本信息失败")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-wrap" style={{ gap: 'var(--app-gap, 16px)' }}>
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        className="w-full max-w-[448px] flex-1"
        onFinish={onSubmit}
      >
        <Form.Item
          name="nickname"
          label={"昵称"}
          rules={[
            { required: true, message: "请输入您的昵称" },
            { min: 2, max: 5, message: "昵称长度为2-5个字符" },
          ]}
        >
          <Input placeholder={"请输入"} maxLength={5} allowClear />
        </Form.Item>
        <Form.Item
          name="phone"
          label={"联系电话"}
          rules={[
            { required: true, message: "请输入您的联系电话" },
            { pattern: chinesePhonePattern, message: "请输入正确的联系电话" },
          ]}
        >
          <Input placeholder={"请输入"} maxLength={11} />
        </Form.Item>
        <Form.Item>
          <Permission code="user:update">
            <Button type="primary" htmlType="submit" loading={submitting}>
              {"更新基本信息"}
            </Button>
          </Permission>
        </Form.Item>
      </Form>
      <div>
        <h2 className="app-block-title" style={{ borderBottom: 'none' }}>头像</h2>
        <div className="app-block-body inline-flex flex-col items-center" style={{ gap: 'var(--app-gap, 16px)' }}>
          <UserAvatar round size={144} src={user?.avatar} name={user?.nickname} />
          <Permission code="user:update">
            <ChunkUpload
              className="items-center"
              mode={StorageMode.Avatar}
              accept={avatarAccept.join(',')}
              validateFile={(file) => {
                if (!avatarAccept.includes(file.type)) {
                  return "头像仅支持 jpg、png、gif、webp"
                }
                if (file.size > maxAvatarBytes) {
                  return "头像不能超过2MB"
                }
              }}
              onSuccess={async () => {
                try {
                  const current = await getCurrentUser()
                  setUser(current)
                  message.success("头像已更新")
                } catch (err) {
                  message.error(err instanceof Error ? err.message : "上传头像失败")
                }
              }}
              onError={(err) => {
                message.error(err.message || "上传头像失败")
              }}
            >
              {({ uploading }) => (
                <Button icon={<CameraOutlined />} loading={uploading}>
                  {"更换头像"}
                </Button>
              )}
            </ChunkUpload>
          </Permission>
        </div>
      </div>
    </div>
  )
}
