import { LogoutOutlined, UserOutlined } from '@ant-design/icons'
import { Button, Dropdown } from 'antd'
import { useNavigate } from 'react-router'
import { UserAvatar } from '@/components/UserAvatar'
import { useTokenStore } from '@/stores/token'
import { useUserStore } from '@/stores/user'
import { useMessage } from '@/hooks/useMessage'
import { logout } from '@/services/auth'
import { readApiError } from '@/types/http'

const profilePath = '/system/settings/basic'

export default function UserMenu() {
  const navigate = useNavigate()
  const user = useUserStore((state) => state.user)
  const message = useMessage()

  async function onLogout() {
    try {
      const payload = await logout()
      message(payload.type, payload.message)
    } catch (err) {
      const failed = readApiError(err, '退出登录失败')
      message(failed.type, failed.message)
    }
    useTokenStore.getState().clearToken()
    useUserStore.getState().clearUser()
    navigate('/login', { replace: true })
  }

  return (
    <Dropdown
      trigger={['click']}
      menu={{
        style: { width: 238 },
        items: [
          {
            key: 'account',
            className: 'user-menu-account',
            label: (
              <div className="flex min-w-0 items-center gap-3 py-1">
                <UserAvatar round size={36} src={user?.extra?.avatar} name={user?.nickname} />
                <span className="min-w-0 flex-1 truncate">{user?.nickname}</span>
              </div>
            ),
          },
          { type: 'divider' },
          { key: 'profile', icon: <UserOutlined />, label: "个人信息" },
          { type: 'divider' },
          { key: 'logout', icon: <LogoutOutlined />, label: "退出登录" },
        ],
        onClick: ({ key }) => {
          if (key === 'profile') {
            navigate(profilePath)
            return
          }
          if (key === 'logout') {
            void onLogout()
          }
        },
      }}
    >
      <Button
        type="text"
        aria-label={"用户菜单"}
        icon={<UserAvatar round size={28} src={user?.extra?.avatar} name={user?.nickname} />}
      >
        <span className="hidden max-w-28 truncate sm:inline">{user?.nickname}</span>
      </Button>
    </Dropdown>
  )
}
