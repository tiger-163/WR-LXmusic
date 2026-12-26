import { memo } from 'react'

import Button, { type BtnProps } from '@/components/common/Button'
import Text from '@/components/common/Text'
import { createStyle } from '@/utils/tools'
import { WEAR_COLORS, WEAR_SHAPE } from '@/config/wearM3'

export interface ButtonProps extends BtnProps {
  size?: number
}

// husk 定制：Wear 高强调主按钮（Primary 填充 + OnPrimary 深紫文字，26dp 圆角）。
export default memo(({ disabled, size = 14, onPress, children }: ButtonProps) => {
  return (
    <Button
      style={{
        ...styles.button,
        backgroundColor: WEAR_COLORS.primary,
        borderRadius: WEAR_SHAPE.large,
        paddingHorizontal: 14,
        paddingVertical: 6,
        minHeight: 48,
        justifyContent: 'center',
        opacity: disabled ? 0.38 : 1,
      }}
      onPress={onPress}
      disabled={disabled}
    >
      <Text size={size} style={{ fontSize: size, lineHeight: 18 }} color={WEAR_COLORS.onPrimary}>{children}</Text>
    </Button>
  )
})

const styles = createStyle({
  button: {
    marginRight: 8,
    marginBottom: 4,
  },
})
