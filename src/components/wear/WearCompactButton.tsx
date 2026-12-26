import { memo, type ReactNode } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '@/components/common/Icon'
import WearText from './WearText'
import { WEAR_COLORS, WEAR_SHAPE, WEAR_SIZE } from '@/config/wearM3'

export interface WearCompactButtonProps {
  icon?: string
  label?: string
  children?: ReactNode
  variant?: 'default' | 'primary' | 'tonal'
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

/** 官方 Wear CompactButton：视觉 32dp（圆角 18、LabelSmall 13sp），触控区外扩至 48dp */
export default memo(({ icon, label, children, variant = 'default', disabled = false, onPress, style }: WearCompactButtonProps) => {
  const bg = variant == 'primary'
    ? WEAR_COLORS.primary
    : variant == 'tonal'
      ? WEAR_COLORS.primaryContainer
      : WEAR_COLORS.surfaceContainer
  const fg = variant == 'primary' ? WEAR_COLORS.onPrimary : WEAR_COLORS.onSurface

  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      activeOpacity={0.75}
      onPress={onPress}
      style={[{ minHeight: 48, justifyContent: 'center', opacity: disabled ? 0.38 : 1 }, style]}
    >
      <View style={{
        height: WEAR_SIZE.compactButtonHeight,
        borderRadius: WEAR_SHAPE.medium,
        backgroundColor: bg,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {icon ? (
          <Icon name={icon as never} rawSize={WEAR_SIZE.compactButtonIcon} color={variant == 'primary' ? WEAR_COLORS.onPrimary : WEAR_COLORS.primary} style={{ flexShrink: 0 }} />
        ) : null}
        {children ?? (label !== undefined ? (
          <WearText variant="labelSmall" color={fg} numberOfLines={1} style={{ marginLeft: icon ? 6 : 0 }}>{label}</WearText>
        ) : null)}
      </View>
    </TouchableOpacity>
  )
})
