import { memo } from 'react'

import Button, { type BtnProps } from '@/components/common/Button'
import Text from '@/components/common/Text'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'
import { useWearM3Tokens } from '@/utils/wearM3'

type ButtonProps = BtnProps

export default memo(({ disabled, onPress, children }: ButtonProps) => {
  const theme = useTheme()
  const wear = useWearM3Tokens()

  return (
    <Button style={{
      ...styles.button,
      backgroundColor: theme['c-button-background'],
      ...(wear.enabled ? { borderRadius: wear.pillRadius, paddingLeft: 16, paddingRight: 16, minHeight: wear.touchTarget, justifyContent: 'center' } : null),
    }} onPress={onPress} disabled={disabled}>
      <Text size={14} color={theme['c-button-font']}>{children}</Text>
    </Button>
  )
})

const styles = createStyle({
  button: {
    paddingLeft: 10,
    paddingRight: 10,
    paddingTop: 5,
    paddingBottom: 5,
    borderRadius: 4,
    marginRight: 10,
  },
})
