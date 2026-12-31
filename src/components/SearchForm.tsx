import { Button, Card, Col, Form, Row, Space } from 'antd'
import type { FormInstance, FormItemProps } from 'antd'
import type { ReactNode } from 'react'

export type SearchFormProps<Q> = {
  onSearch: (values?: Q) => void
  compactForm?: FormInstance<Q>
  title?: ReactNode
  tools?: ReactNode
  children: ReactNode
}

/** 列表页顶部筛选。查询提交字段值，重置清空并传 undefined。 */
export function SearchForm<Q>({ onSearch, title, tools, children, compactForm }: SearchFormProps<Q>) {
  const [form] = Form.useForm<Q>(compactForm)

  if (compactForm) {
    return (
      <div className="app-compact-filters shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
          <h1 className="m-0 text-sm font-medium">{title}</h1>
          {tools}
        </div>
        <Form form={form} onFinish={onSearch} className="flex flex-wrap items-center gap-2">
          {children}
        </Form>
      </div>
    )
  }

  return (
    <Card className="app-filters shrink-0" styles={{ body: { padding: 'var(--app-gap, 16px)' } }}>
      {title && <h1 className="m-0 shrink-0 text-xl leading-7 font-semibold">{title}</h1>}
      <Form form={form} onFinish={onSearch} labelCol={{ style: { width: 88 } }} colon>
        <Row gutter={[16, 16]} align="middle" wrap>
          {children}
          <Col xs={24} sm={12} md={6} className="ml-auto">
            <div className="flex justify-end">
              <Space>
                <Button
                  onClick={() => {
                    form.resetFields()
                    onSearch(undefined)
                  }}
                >
                  重置
                </Button>
                <Button type="primary" htmlType="submit">查询</Button>
              </Space>
            </div>
          </Col>
        </Row>
      </Form>
      {tools}
    </Card>
  )
}

export function SearchField({ children, ...item }: FormItemProps & { children: ReactNode }) {
  return (
    <Col xs={24} sm={12} md={6}>
      <Form.Item {...item} className="mb-0">
        {children}
      </Form.Item>
    </Col>
  )
}
