import { App, Button, Form, Input, Select, theme as antdTheme } from 'antd'
import { useEffect, useRef, useState } from 'react'
import AuthScreen from '@/layouts/AuthLayout'
import { useInitStore } from '@/stores'
import { dialCodeOptions } from '@/constants/options'
import { createFounder } from '@/services/init'
import { DialCodeOption } from './DialCodeOption'

type InitForm = {
  nickname: string
  phone: string
  password: string
  confirm: string
}

type FieldName = keyof InitForm

type FormProblem = {
  name: FieldName
  message: string
}

const steps = ['填写昵称、手机号和密码', '完成后登录后台']

export default function InitPage() {
  const { token } = antdTheme.useToken()
  const { message } = App.useApp()
  const setFounder = useInitStore((state) => state.setFounder)
  const [form] = Form.useForm<InitForm>()
  const summaryRef = useRef<HTMLDivElement>(null)
  const [problems, setProblems] = useState<FormProblem[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [dialCode, setDialCode] = useState(dialCodeOptions[0].value)
  const currentDialCode = dialCodeOptions.find((item) => item.value === dialCode) ?? dialCodeOptions[0]

  useEffect(() => {
    if (form.isFieldTouched('phone')) {
      void form.validateFields(['phone'])
    }
  }, [dialCode, form])

  function focusField(name: FieldName) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    form.scrollToField(name, { block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
    const instance = form.getFieldInstance(name) as { focus?: () => void } | undefined
    instance?.focus?.()
  }

  function onFinishFailed(info: { errorFields: { name: (string | number)[]; errors: string[] }[] }) {
    const next = info.errorFields.flatMap((field) => {
      const name = field.name[0]
      const message = field.errors[0]
      if (typeof name !== 'string' || !message) return []
      return [{ name: name as FieldName, message }]
    })
    setProblems(next)
    queueMicrotask(() => summaryRef.current?.focus())
  }

  async function onFinish(values: InitForm) {
    setSubmitting(true)
    try {
      const founder = await createFounder({
        nickname: values.nickname,
        phone: `${dialCode}${values.phone}`,
        password: values.password,
      })
      message.success('初始化完成')
      setProblems([])
      setFounder(founder)
    } catch (err) {
      message.error(err instanceof Error ? err.message : '初始化失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthScreen
      title="创建超级管理员"
      aside={
        <>
          <p className="mb-4 text-sm" style={{ color: token.colorTextSecondary }}>
            首次使用
          </p>
          <h2 className="app-block-title mb-0 text-base">初始化系统</h2>
          <p className="app-block-body max-w-sm text-base leading-7" style={{ color: token.colorTextSecondary }}>
            创建超级管理员。完成后使用该账号登录后台。
          </p>
          <ol className="app-stack m-0 list-none p-0" style={{ marginTop: 'var(--app-gap, 16px)' }}>
            {steps.map((step, index) => (
              <li key={step} className="flex items-center" style={{ gap: 'var(--app-gap, 16px)' }}>
                <span
                  aria-hidden
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium"
                  style={{ background: token.colorPrimaryBg, color: token.colorPrimary }}
                >
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </>
      }
    >
          {problems.length > 0 ? (
            <div
              ref={summaryRef}
              tabIndex={-1}
              role="alert"
              aria-labelledby="init-error-title"
              className="outline-offset-2 focus-visible:outline-2"
              style={{
                marginBottom: 'var(--app-gap, 16px)',
                padding: 'var(--app-gap, 16px)',
                borderRadius: 'var(--app-radius, 2px)',
                background: token.colorErrorBg,
                color: token.colorError,
              }}
            >
              <p id="init-error-title" className="app-block-title" style={{ color: 'inherit' }}>
                请先完成以下内容
              </p>
              <ul className="app-block-body m-0 list-disc ps-5">
                {problems.map((item) => (
                  <li key={item.name}>
                    <button
                      type="button"
                      className="cursor-pointer text-left underline"
                      style={{ color: token.colorError }}
                      onClick={() => focusField(item.name)}
                    >
                      {item.message}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <Form<InitForm>
            form={form}
            layout="vertical"
            requiredMark={false}
            size="large"
            validateTrigger="onBlur"
            scrollToFirstError
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
          >
            <Form.Item
              name="nickname"
              label="昵称"
              rules={[
                { required: true, message: '请输入昵称' },
                { min: 2, max: 5, message: '昵称长度为2-5个字符' },
              ]}
            >
              <Input placeholder="请输入" maxLength={5} allowClear autoComplete="nickname" />
            </Form.Item>
            <Form.Item
              name="phone"
              label="手机号"
              rules={[
                { required: true, message: '请输入手机号' },
                { pattern: currentDialCode.pattern, message: '请输入正确的手机号' },
              ]}
            >
              <Input
                addonBefore={
                  <Select
                    aria-label="区号"
                    value={dialCode}
                    onChange={setDialCode}
                    variant="borderless"
                    popupMatchSelectWidth={false}
                    options={dialCodeOptions}
                    optionRender={(option) => {
                      const code = dialCodeOptions.find((item) => item.value === option.value)
                      return code ? <DialCodeOption {...code} /> : option.label
                    }}
                  />
                }
                placeholder="请输入"
                maxLength={currentDialCode.maxLength}
                autoComplete="tel"
                inputMode="numeric"
              />
            </Form.Item>
            <Form.Item
              name="password"
              label="密码"
              rules={[
                { required: true, message: '请输入密码' },
                { max: 64, message: '密码不能超过64个字符' },
              ]}
            >
              <Input.Password placeholder="请输入" maxLength={64} autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              name="confirm"
              label="确认密码"
              dependencies={['password']}
              rules={[
                { required: true, message: '请再次输入密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve()
                    }
                    return Promise.reject(new Error('两次输入的密码不一致'))
                  },
                }),
              ]}
            >
              <Input.Password placeholder="请输入" maxLength={64} autoComplete="new-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block className="min-h-11" loading={submitting}>
              完成
            </Button>
          </Form>
    </AuthScreen>
  )
}
