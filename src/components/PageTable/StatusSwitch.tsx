import { Switch } from 'antd'
import { useState } from 'react'
import { Status } from '@/constants/enums'

/** 列表启用状态开关。 */
export function StatusSwitch({
  value,
  onChange,
  disabled,
}: {
  value: Status
  onChange: (status: Status) => Promise<void>
  disabled?: boolean
}) {
  const [loading, setLoading] = useState(false)

  return (
    <Switch
      size="small"
      checked={value === Status.Enabled}
      loading={loading}
      disabled={disabled}
      onChange={async (checked) => {
        setLoading(true)
        try {
          await onChange(checked ? Status.Enabled : Status.Disabled)
        } finally {
          setLoading(false)
        }
      }}
    />
  )
}
