import { memo, type ReactNode } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '@/components/common/Icon'
import WearText from './WearText'
import { WEAR_COLORS, WEAR_SHAPE, WEAR_SIZE } from '@/config/wearM3'

export interface WearButtonProps {
  /** 图标名（项目 IcoMoon 字体图标） */
  icon?: string
  label?: string
  secondaryLabel?: string
  children?: ReactNode
  /** default=SurfaceContainer（常规），primary=Primary 高强调（每屏最多一个），tonal=PrimaryContainer */
  variant?: 'default' | 'primary' | 'tonal'
  /** 纯文字/无副标签时是否居中（官方规则：有图标或副标签时左对齐，仅主标签且无图标时居中） */
  centered?: boolean
  disabled?: boolean
  onPress?: () => void
  onLongPress?: () => void
  minHeight?: number
  style?: StyleProp<ViewStyle>
  iconColor?: string
  textColor?: string
  /** 右侧附加元素（如 chevron-right） */
  trailingIcon?: string
}

/** Google 官方 Wear Material 3 Button（52dp 高、26dp 圆角、LabelMedium 15sp 主标签） */
export default memo(({
  icon,
  label,
  secondaryLabel,
  children,
  variant = 'default',
  centered,
  disabled = false,
  onPress,
  onLongPress,
  minHeight,
  style,
  iconColor,
  textColor,
  trailingIcon,
}: WearButtonProps) => {
  const bg = variant == 'primary'
    ? WEAR_COLORS.primary
    : variant == 'tonal'
      ? WEAR_COLORS.primaryContainer
      : WEAR_COLORS.surfaceContainer
  const fg = textColor ?? (variant == 'primary' ? WEAR_COLORS.onPrimary : variant == 'tonal' ? WEAR_COLORS.onPrimaryContainer : WEAR_COLORS.onSurface)
  const ic = iconColor ?? (variant == 'primary' ? WEAR_COLORS.onPrimary : variant == 'tonal' ? WEAR_COLORS.onPrimaryContainer : WEAR_COLORS.primary)
  const hasSecondary = !!secondaryLabel
  const alignCenter = centered ?? (!icon && !hasSecondary)
  const height = minHeight ?? WEAR_SIZE.buttonHeight

  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      activeOpacity={0.75}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[
        {
          minHeight: height,
          borderRadius: WEAR_SHAPE.large,
          backgroundColor: bg,
          paddingHorizontal: WEAR_SIZE.buttonPaddingH,
          paddingVertical: WEAR_SIZE.buttonPaddingV,
          flexDirection: 'row',
          alignItems: 'center',
          opacity: disabled ? 0.38 : 1,
        },
        style,
      ]}
    >
      {icon ? (
        <Icon name={icon as never} rawSize={WEAR_SIZE.buttonIcon} color={ic} style={{ flexGrow: 0, flexShrink: 0 }} />
      ) : null}
      <View style={{
        flexGrow: 1,
        flexShrink: 1,
        marginLeft: icon ? WEAR_SIZE.buttonIconGap : 0,
        alignItems: alignCenter ? 'center' : 'flex-start',
        justifyContent: 'center',
      }}>
        {children
          ? children
          : (
              <>
                {label !== undefined
                  ? <WearText variant="labelMedium" color={fg} numberOfLines={1} style={{ textAlign: alignCenter ? 'center' : 'left' }}>{label}</WearText>
                  : null}
                {hasSecondary
                  ? <WearText variant="labelSmall" color={fg} numberOfLines={1} style={{ opacity: 0.8, marginTop: 1, textAlign: alignCenter ? 'center' : 'left' }}>{secondaryLabel}</WearText>
                  : null}
              </>
            )}
      </View>
      {trailingIcon ? (
        <Icon name={trailingIcon as never} rawSize={20} color={variant == 'primary' ? WEAR_COLORS.onPrimary : WEAR_COLORS.onSurfaceVariant} style={{ marginLeft: 4 }} />
      ) : null}
    </TouchableOpacity>
  )
})
