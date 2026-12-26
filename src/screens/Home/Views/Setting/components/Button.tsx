import { memo } from 'react'

import Button, { type BtnProps } from '@/components/common/Button'
import Text from '@/components/common/Text'
import { createStyle } from '@/utils/tools'
import { WEAR_COLORS, WEAR_SHAPE } from '@/config/wearM3'

type ButtonProps = BtnProps

export default memo(({ disabled, onPress, children }: ButtonProps) => {
  return (
    <Button style={{
      ...styles.button,
      backgroundColor: WEAR_COLORS.surfaceContainer,
      borderRadius: WEAR_SHAPE.large,
      paddingLeft: 14,
      paddingRight: 14,
      minHeight: 48,
      justifyContent: 'center',
      opacity: disabled ? 0.38 : 1,
    }} onPress={onPress} disabled={disabled}>
      <Text size={14} style={{ fontSize: 14, lineHeight: 18 }} color={WEAR_COLORS.onSurface}>{children}</Text>
    </Button>
  )
})

const styles = createStyle({
  button: {
    paddingTop: 6,
    paddingBottom: 6,
    marginBottom: 4,
  },
})
