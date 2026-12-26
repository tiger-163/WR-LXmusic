import { memo, useRef, type ReactNode } from 'react'
import { PanResponder, View, type StyleProp, type ViewStyle } from 'react-native'
import TimeText from './TimeText'
import WearIconButton from './WearIconButton'
import WearText from './WearText'
import { WEAR_COLORS, WEAR_SHAPE, WEAR_SIZE } from '@/config/wearM3'

/** 左边缘右滑返回手势（Wear OS 官方 swipe-to-dismiss 交互习惯，限制在左边缘避免与滑块/横滑列表冲突） */
export const WearSwipeBack = memo(({ onBack, enabled = true, edgeWidth = 56, children, style }: {
  onBack: () => void
  enabled?: boolean
  edgeWidth?: number
  children: ReactNode
  style?: StyleProp<ViewStyle>
}) => {
  const onBackRef = useRef(onBack)
  onBackRef.current = onBack

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (evt, gs) => {
        return gs.dx > 16 && Math.abs(gs.dx) > Math.abs(gs.dy) * 2 && evt.nativeEvent.pageX <= edgeWidth
      },
      onPanResponderRelease: (_evt, gs) => {
        if (gs.dx > 48) onBackRef.current()
      },
      onPanResponderTerminationRequest: () => true,
    }),
  ).current

  return (
    <View style={[{ flex: 1 }, style]} {...pan.panHandlers}>
      {children}
    </View>
  )
})

/** 官方 Wear 顶部栏：返回小圆钮 + 居中 TimeText + 可选右侧操作（不用手机式大标题栏/汉堡菜单） */
export const WearPageHeader = memo(({ onBack, title, right }: { onBack?: () => void, title?: string, right?: ReactNode }) => {
  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 48,
      paddingHorizontal: 8,
      backgroundColor: WEAR_COLORS.background,
    }}>
      <View style={{ width: 48, alignItems: 'flex-start' }}>
        {onBack
          ? <WearIconButton icon="chevron-left" variant="standard" size={40} iconSize={24} onPress={onBack} color={WEAR_COLORS.onSurface} />
          : null}
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {title
          ? <WearText variant="titleMedium" color={WEAR_COLORS.onSurface} numberOfLines={1}>{title}</WearText>
          : <TimeText />}
      </View>
      <View style={{ width: 48, alignItems: 'flex-end' }}>
        {right}
      </View>
    </View>
  )
})

/** 右侧 PositionIndicator 滚动位置指示条（官方 Lists 规范） */
export const PositionIndicator = memo(({ progress, visibleRatio }: { progress: number, visibleRatio: number }) => {
  const ratio = Math.min(Math.max(visibleRatio, 0.18), 1)
  const thumbPct = `${Math.round(ratio * 100)}%` as `${number}%`
  const topPct = `${Math.round(Math.min(Math.max(progress, 0), 1) * (1 - ratio) * 100)}%` as `${number}%`
  return (
    <View pointerEvents="none" style={{
      position: 'absolute',
      right: 2,
      top: 72,
      bottom: 16,
      width: 4,
      borderRadius: WEAR_SHAPE.full,
      backgroundColor: 'rgba(202, 196, 208, 0.16)',
    }}>
      <View style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: topPct,
        height: thumbPct,
        borderRadius: WEAR_SHAPE.full,
        backgroundColor: WEAR_COLORS.onSurfaceVariant,
        opacity: 0.7,
      }} />
    </View>
  )
})


/** 官方 Lists 通用左右边距（5.2%）样式辅助 */
export const getWearContentPadding = (screenW: number) => ({
  paddingHorizontal: Math.round(screenW * WEAR_SIZE.screenMarginPct),
  paddingTop: WEAR_SIZE.gapGroup,
  paddingBottom: WEAR_SIZE.gapSection * 2,
})
