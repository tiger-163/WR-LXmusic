import { memo } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '@/components/common/Icon'
import { WEAR_COLORS, WEAR_SHAPE } from '@/config/wearM3'

export interface WearIconButtonProps {
  icon: string
  /** 圆形视觉直径（默认 48，S=48 / M=52 / L=60） */
  size?: number
  iconSize?: number
  /** standard=透明底，surface=SurfaceContainer 底，tonal=PrimaryContainer 底，primary=Primary 底（主强调） */
  variant?: 'standard' | 'surface' | 'tonal' | 'primary'
  color?: string
  disabled?: boolean
  onPress?: () => void
  onLongPress?: () => void
  style?: StyleProp<ViewStyle>
}

/** 官方 Wear IconButton：圆形（CornerFull），触控区不小于 48dp */
export default memo(({ icon, size = 48, iconSize, variant = 'surface', color, disabled = false, onPress, onLongPress, style }: WearIconButtonProps) => {
  const bg = variant == 'primary'
    ? WEAR_COLORS.primary
    : variant == 'tonal'
      ? WEAR_COLORS.primaryContainer
      : variant == 'surface'
        ? WEAR_COLORS.surfaceContainer
        : 'transparent'
  const ic = color ?? (variant == 'primary'
    ? WEAR_COLORS.onPrimary
    : variant == 'tonal'
      ? WEAR_COLORS.onPrimaryContainer
      : WEAR_COLORS.onSurface)

  // 保证外层触控区 >=48dp，同时视觉圆保持指定直径
  const touchSize = Math.max(size, 48)

  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      activeOpacity={0.75}
      onPress={onPress}
      onLongPress={onLongPress}
      hitSlop={4}
      style={[
        {
          width: touchSize,
          height: touchSize,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.38 : 1,
        },
        style,
      ]}
    >
      <View style={{
        width: size,
        height: size,
        borderRadius: WEAR_SHAPE.full,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Icon name={icon as never} rawSize={iconSize ?? Math.round(size * 0.5)} color={ic} />
      </View>
    </TouchableOpacity>
  )
})
