import { useCallback, useEffect, useState } from 'react'
import { type StyleProp, type ViewStyle } from 'react-native'
import { tipDialog } from '@/utils/tools'
import { scaleSizeH } from '@/utils/pixelRatio'
import WearSwitchButton from '@/components/wear/WearSwitchButton'

export interface CheckBoxProps {
  check: boolean
  label?: string
  children?: React.ReactNode
  onChange: (check: boolean) => void
  disabled?: boolean
  need?: boolean
  size?: number
  marginRight?: number
  marginBottom?: number

  helpTitle?: string
  helpDesc?: string
}

// husk 定制：通用勾选框改为 Google 官方 Wear SwitchButton 形态（26dp 圆角 + 右侧 Switch 轨道）。
export default ({ check, label, children, onChange, helpTitle, helpDesc, disabled = false, need = false, marginRight = 0, marginBottom = 0 }: CheckBoxProps) => {
  const [isDisabled, setDisabled] = useState(false)

  useEffect(() => {
    if (need) {
      if (check && !isDisabled) setDisabled(true)
      else if (!check && isDisabled) setDisabled(false)
    } else if (isDisabled) {
      setDisabled(false)
    }
  }, [check, need, isDisabled])

  const handleChange = useCallback(() => {
    if (isDisabled || disabled) return
    onChange?.(!check)
  }, [isDisabled, disabled, onChange, check])

  const handleShowHelp = (helpTitle || helpDesc)
    ? () => {
        void tipDialog({
          title: helpTitle ?? '',
          message: helpDesc,
          btnText: global.i18n.t('understand'),
        })
      }
    : undefined

  const style: StyleProp<ViewStyle> = {
    marginBottom: marginBottom ? scaleSizeH(marginBottom) : undefined,
    marginRight: marginRight ? scaleSizeH(marginRight) : undefined,
  }

  return (
    <WearSwitchButton
      check={check}
      label={label}
      onChange={handleChange}
      disabled={disabled || isDisabled}
      onHelp={handleShowHelp}
      style={style}
    >
      {label === undefined ? children : undefined}
    </WearSwitchButton>
  )
}
