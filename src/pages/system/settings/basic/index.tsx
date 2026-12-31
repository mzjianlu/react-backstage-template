import { CameraOutlined } from '@ant-design/icons'
import { Button, Form, Input } from 'antd'
import { useEffect, useState } from 'react'
import { UserAvatar } from '@/components/UserAvatar'
import { Permission } from '@/components/Permission'
import { ChunkUpload, UploadType } from '@/components/ChunkUpload'
import { useMessage } from '@/hooks/useMessage'
import { useUserStore } from '@/stores'
import { chinesePhonePattern } from '@/constants/regex'
import { getCurrentUser, updateProfile } from '@/services/user'
import { readApiError } from '@/types/http'
import type { UserProfileRequest } from '@/types/user'

const avatarAccept = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const maxAvatarBytes = 2 * 1024 * 1024

export default function BasicPage() {
  const message = useMessage()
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
      const payload = await updateProfile({
        nickname: values.nickname,
        phone: values.phone,
      })
      message(payload.type, payload.message)
      const currentPayload = await getCurrentUser()
      setUser(currentPayload.data)
    } catch (err) {
      const failed = readApiError(err, "更新基本信息失败")
      message(failed.type, failed.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app-profile flex max-w-2xl flex-wrap items-start gap-x-14 gap-y-6">
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        className="min-w-0 flex-[1_1_300px]"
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
          <Input className="app-numeric" placeholder={"请输入"} maxLength={11} />
        </Form.Item>
        <Form.Item>
          <Permission code="user:update">
            <Button type="primary" htmlType="submit" loading={submitting}>
              {"更新基本信息"}
            </Button>
          </Permission>
        </Form.Item>
      </Form>
      <div className="app-profile-avatar flex flex-col items-center gap-3.5">
        <span className="self-start text-[13px]">头像</span>
        <UserAvatar round size={112} src={user?.extra?.avatar} name={user?.nickname} />
        <Permission code="user:update">
          <ChunkUpload
            className="min-w-0! w-28 items-center"
            type={UploadType.Local}
            accept={avatarAccept.join(',')}
            showUploadList={false}
            validateFile={(file) => {
              if (!avatarAccept.includes(file.type)) {
                return "头像仅支持 jpg、png、gif、webp"
              }
              if (file.size > maxAvatarBytes) {
                return "头像不能超过2MB"
              }
            }}
            onSuccess={async (file) => {
              try {
                if (!user) {
                  return
                }
                const avatar = /^(https?:|data:|blob:)/i.test(file.path)
                  ? file.path
                  : `/file/${file.name}`
                const payload = await updateProfile({
                  nickname: user.nickname,
                  phone: user.phone,
                  extra: { avatar },
                })
                message(payload.type, payload.message)
                const currentPayload = await getCurrentUser()
                setUser(currentPayload.data)
              } catch (err) {
                const failed = readApiError(err, "上传头像失败")
                message(failed.type, failed.message)
              }
            }}
            onError={(err) => {
              const failed = readApiError(err, "上传头像失败")
              message(failed.type, failed.message)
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
  )
}
