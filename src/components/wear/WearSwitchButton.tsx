import { memo, type ReactNode } from 'react'
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '@/components/common/Icon'
import WearText from './WearText'
import { WEAR_COLORS, WEAR_SHAPE, WEAR_SIZE } from '@/config/wearM3'

export interface WearSwitchButtonProps {
  check: boolean
  label?: string
  secondaryLabel?: string
  children?: ReactNode
  onChange?: (check: boolean) => void
  onPress?: () => void
  disabled?: boolean
  onHelp?: () => void
  style?: StyleProp<ViewStyle>
}

/** 官方 Switch 轨道与滑块（SwitchButtonTokens：勾选轨道 Primary、滑块 PrimaryContainer；未勾选轨道 SurfaceContainer+Outline 边框、滑块 Outline） */
export const WearSwitchTrack = ({ check }: { check: boolean }) => {
  const trackW = WEAR_SIZE.switchTrackWidth
  const trackH = WEAR_SIZE.switchTrackHeight
  const thumb = WEAR_SIZE.switchThumbSize
  return (
    <View style={{
      width: trackW,
      height: trackH,
      borderRadius: WEAR_SHAPE.full,
      backgroundColor: check ? WEAR_COLORS.primary : WEAR_COLORS.surfaceContainer,
      borderWidth: check ? 0 : 1.5,
      borderColor: WEAR_COLORS.outline,
      justifyContent: 'center',
      alignItems: check ? 'flex-end' : 'flex-start',
      paddingHorizontal: 3,
    }}>
      <View style={{
        width: thumb,
        height: thumb,
        borderRadius: WEAR_SHAPE.full,
        backgroundColor: check ? WEAR_COLORS.primaryContainer : WEAR_COLORS.outline,
      }} />
    </View>
  )
}

/** Google 官方 Wear SwitchButton（26dp 圆角，勾选 PrimaryContainer 底，右侧 Switch） */
export default memo(({ check, label, secondaryLabel, children, onChange, onPress, disabled = false, onHelp, style }: WearSwitchButtonProps) => {
  const handlePress = () => {
    if (disabled) return
    if (onPress) onPress()
    else onChange?.(!check)
  }
  return (
    <TouchableOpacity
      accessibilityRole="switch"
      accessibilityState={{ checked: check, disabled }}
      disabled={disabled}
      activeOpacity={0.75}
      onPress={handlePress}
      style={[
        {
          minHeight: WEAR_SIZE.switchButtonHeight,
          borderRadius: WEAR_SHAPE.large,
          backgroundColor: check ? WEAR_COLORS.primaryContainer : WEAR_COLORS.surfaceContainer,
          paddingLeft: 14,
          paddingRight: 12,
          paddingVertical: 8,
          marginVertical: WEAR_SIZE.gapSameGroup / 2,
          flexDirection: 'row',
          alignItems: 'center',
          opacity: disabled ? 0.38 : 1,
        },
        style,
      ]}
    >
      <View style={{ flex: 1, flexShrink: 1, marginRight: 10 }}>
        {children ?? (label !== undefined ? (
          <>
            <WearText variant="labelMedium" color={WEAR_COLORS.onSurface} numberOfLines={2}>{label}</WearText>
            {secondaryLabel ? (
              <WearText variant="labelSmall" color={check ? WEAR_COLORS.onPrimaryContainer : WEAR_COLORS.onSurfaceVariant} numberOfLines={2} style={{ marginTop: 2 }}>
                {secondaryLabel}
              </WearText>
            ) : null}
          </>
        ) : null)}
      </View>
      {onHelp ? (
        <TouchableOpacity onPress={onHelp} hitSlop={8} style={{ paddingHorizontal: 6, paddingVertical: 8 }}>
          <Icon name={'help' as never} rawSize={20} color={check ? WEAR_COLORS.primary : WEAR_COLORS.onSurfaceVariant} />
        </TouchableOpacity>
      ) : null}
      <WearSwitchTrack check={check} />
    </TouchableOpacity>
  )
})
