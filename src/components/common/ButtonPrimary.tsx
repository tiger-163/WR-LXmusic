import { memo } from 'react'

import Button, { type BtnProps } from '@/components/common/Button'
import Text from '@/components/common/Text'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'
import { useWearM3Tokens } from '@/utils/wearM3'

export interface ButtonProps extends BtnProps {
  size?: number
}

export default memo(({ disabled, size = 14, onPress, children }: ButtonProps) => {
  const theme = useTheme()
  const wear = useWearM3Tokens()

  return (
    <Button
      style={{
        ...styles.button,
        backgroundColor: theme['c-button-background'],
        borderRadius: wear.pillRadius,
        paddingHorizontal: 16,
        paddingVertical: 8,
        minHeight: wear.touchTarget,
        justifyContent: 'center',
      }}
      onPress={onPress}
      disabled={disabled}
    >
      <Text size={size} color={theme['c-button-font']}>{children}</Text>
    </Button>
  )
})

const styles = createStyle({
  button: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    marginRight: 10,
  },
})
