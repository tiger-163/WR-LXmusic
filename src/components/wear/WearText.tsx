import { memo, type ReactNode } from 'react'
import { Text as RNText, type TextProps as RNTextProps, type StyleProp, type TextStyle, type ColorValue } from 'react-native'
import { WEAR_COLORS, WEAR_TYPE, type WearTypeToken } from '@/config/wearM3'

export interface WearTextProps extends Omit<RNTextProps, 'style'> {
  variant?: WearTypeToken
  color?: ColorValue
  style?: StyleProp<TextStyle>
  children?: ReactNode
}

/** 官方 Wear 字体排版组件（原生 sp，不经 setSpText 二次放大） */
export default memo(({ variant = 'bodyLarge', color, style, children, ...props }: WearTextProps) => (
  <RNText allowFontScaling={false} {...props} style={[WEAR_TYPE[variant], { color: color ?? WEAR_COLORS.onSurface }, style]}>
    {children}
  </RNText>
))
