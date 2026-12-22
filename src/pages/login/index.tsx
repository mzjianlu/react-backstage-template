import { Button, Form, Input, Tabs } from 'antd'
import { LottieSvg } from 'lottie-react'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import AuthScreen from '@/layouts/AuthLayout'
import { useMessage } from '@/hooks/useMessage'
import { useTokenStore } from '@/stores/token'
import { useUserStore } from '@/stores/user'
import { login } from '@/services/auth'
import { readApiError } from '@/types/http'
import loginAnimation from './login.json'

type PasswordForm = {
  phone: string
  password: string
}

export default function LoginPage() {
  const message = useMessage()
  const navigate = useNavigate()
  const token = useTokenStore((state) => state.token)
  const [submitting, setSubmitting] = useState(false)

  if (token) {
    return <Navigate to="/" replace />
  }

  async function onPasswordLogin(values: PasswordForm) {
    setSubmitting(true)
    try {
      const payload = await login({ phone: values.phone, password: values.password })
      message(payload.type, payload.message)
      useTokenStore.getState().setToken(payload.data.token, payload.data.refresh_token)
      useUserStore.getState().setUser(payload.data.user)
      navigate('/', { replace: true })
    } catch (err) {
      const failed = readApiError(err, "登录失败")
      message(failed.type, failed.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthScreen
      title="登录控制台"
      aside={
        <div className="w-[min(520px,42vw)] text-center">
          <LottieSvg src={loginAnimation} loop aria-hidden className="mx-auto h-[360px] w-full" />
        </div>
      }
    >
      <Tabs
        items={[
          {
            key: 'password',
            label: '密码登录',
            children: (
              <Form layout="vertical" requiredMark={false} onFinish={onPasswordLogin}>
                <Form.Item name="phone" rules={[{ required: true, message: '请输入手机号' }]}>
                  <Input size="large" placeholder="请输入手机号" autoComplete="tel" />
                </Form.Item>
                <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
                  <Input.Password size="large" placeholder="请输入密码" autoComplete="current-password" />
                </Form.Item>
                <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
                  登录
                </Button>
              </Form>
            ),
          },
        ]}
      />
    </AuthScreen>
  )
}
