import { Button, Col, Form, Row, Space } from 'antd'
import type { FormItemProps } from 'antd'
import type { ReactNode } from 'react'

export type SearchFormProps<Q> = {
  onSearch: (values?: Q) => void
  children: ReactNode
}

export function SearchForm<Q>({ onSearch, children }: SearchFormProps<Q>) {
  const [form] = Form.useForm<Q>()

  return (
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
