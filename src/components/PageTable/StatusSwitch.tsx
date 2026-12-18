import { Switch } from 'antd'
import { useState } from 'react'
import { Status, statusText } from '@/constants/enums'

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

  const control = (
    <Switch
      aria-label={statusText(value)}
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

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-[13px]">
      {control}
      {statusText(value)}
    </span>
  )
}
