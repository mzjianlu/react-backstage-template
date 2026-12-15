import { List } from 'antd'
import { PasswordModify } from './components/ChangePasswordModal'

export default function SecurityPage() {

  return (
    <List
      itemLayout="horizontal"
      dataSource={[{ title: "账号密码" }]}
      renderItem={(item) => (
        <List.Item actions={[<PasswordModify key="modify" />]}>
          <List.Item.Meta title={item.title} description={"默认初始化密码：123456"} />
        </List.Item>
      )}
    />
  )
}
