import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { View, PanResponder, StyleSheet, type ViewStyle } from 'react-native'
import { useDrag } from '@/utils/hooks'
import { Icon } from '@/components/common/Icon'
import { WEAR_COLORS } from '@/config/wearM3'

const TRACK_HEIGHT = 4
const DOT_SIZE = 12
const BAR_CONTAINER_HEIGHT = 32

const PreassBar = memo(({ onDragState, setDragProgress, onSetProgress }: {
  onDragState: (drag: boolean) => void
  setDragProgress: (progress: number) => void
  onSetProgress: (progress: number) => void
}) => {
  const { onLayout, onDragStart, onDragEnd, onDrag } = useDrag(onSetProgress, onDragState, setDragProgress)
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderMove: (_evt, gestureState) => { onDrag(gestureState.dx) },
      onPanResponderGrant: (evt, gestureState) => { onDragStart(gestureState.dx, evt.nativeEvent.locationX) },
      onPanResponderRelease: () => { onDragEnd() },
      onPanResponderTerminate: () => { onDragEnd() },
    }),
  ).current

  return <View onLayout={onLayout} style={stylesPress} {...panResponder.panHandlers} />
})

const Progress = ({ progress, duration, buffered }: {
  progress: number
  duration: number
  buffered: number
}) => {
  const [draging, setDraging] = useState(false)
  const [dragProgress, setDragProgress] = useState(0)
  const safeProgress = Math.min(Math.max(progress || 0, 0), 1)
  const safeBuffered = Math.min(Math.max(buffered || 0, 0), 1)
  const progressStr = `${safeProgress * 100}%` as `${number}%`
  const dragStr = `${Math.min(Math.max(dragProgress, 0), 1) * 100}%` as `${number}%`

  const durationRef = useRef(duration)
  useEffect(() => { durationRef.current = duration }, [duration])
  const onSetProgress = useCallback((p: number) => {
    global.app_event.setProgress(p * durationRef.current)
  }, [])

  const activeWidth = draging ? dragStr : progressStr
  const dotStyle = {
    position: 'absolute' as const,
    right: -DOT_SIZE / 2,
    top: -(DOT_SIZE - TRACK_HEIGHT) / 2,
  }

  return (
    <View style={stylesWrap}>
      <View style={{ width: '100%', height: TRACK_HEIGHT, borderRadius: 2, backgroundColor: WEAR_COLORS.surfaceContainerHigh }}>
        <View style={{ position: 'absolute', left: 0, top: 0, height: TRACK_HEIGHT, borderRadius: 2, backgroundColor: WEAR_COLORS.outlineVariant, width: `${safeBuffered * 100}%` }} />
        <View style={{ position: 'absolute', left: 0, top: 0, height: TRACK_HEIGHT, borderRadius: 2, backgroundColor: WEAR_COLORS.primary, width: activeWidth }}>
          <Icon name="full_stop" color={WEAR_COLORS.primary} rawSize={DOT_SIZE} style={dotStyle} />
        </View>
      </View>
      <PreassBar onDragState={setDraging} setDragProgress={setDragProgress} onSetProgress={onSetProgress} />
    </View>
  )
}

const stylesWrap: ViewStyle = {
  width: '100%',
  height: BAR_CONTAINER_HEIGHT,
  justifyContent: 'center' as const,
}

const stylesPress: ViewStyle = {
  position: 'absolute' as const,
  left: 0,
  top: 0,
  height: BAR_CONTAINER_HEIGHT,
  width: '100%',
  zIndex: 6,
}

export default Progress
