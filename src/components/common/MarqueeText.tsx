import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, View, type LayoutChangeEvent, type StyleProp, type TextStyle } from 'react-native'
import Text from '@/components/common/Text'

interface MarqueeTextProps {
  text: string
  size?: number
  style?: StyleProp<TextStyle>
  /** 滚动速度（每秒移动的逻辑像素） */
  speed?: number
  /** 每次滚动前后的停顿时间（毫秒） */
  delay?: number
}

// husk 定制：单行文本，内容超出容器宽度时左右来回滚动显示，未超出则正常居中/靠左显示
export default ({ text, size = 13, style, speed = 26, delay = 1500 }: MarqueeTextProps) => {
  const [containerWidth, setContainerWidth] = useState(0)
  const [textWidth, setTextWidth] = useState(0)
  const translateX = useRef(new Animated.Value(0)).current

  const overflow = containerWidth > 0 && textWidth > containerWidth + 1

  useEffect(() => {
    translateX.stopAnimation()
    translateX.setValue(0)
    if (!overflow) return
    const distance = textWidth - containerWidth
    const duration = Math.max(1500, Math.round(distance / speed * 1000))
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(translateX, {
        toValue: -distance, duration, delay, easing: Easing.linear, useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 0, duration, delay, easing: Easing.linear, useNativeDriver: true,
      }),
    ]))
    animation.start()
    return () => { animation.stop() }
  }, [overflow, textWidth, containerWidth, text, delay, speed, translateX])

  return (
    <View
      style={{ overflow: 'hidden', flexDirection: 'row', justifyContent: overflow ? 'flex-start' : 'center' }}
      onLayout={(e: LayoutChangeEvent) => { setContainerWidth(e.nativeEvent.layout.width) }}
    >
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX }] }}>
        <Text
          size={size}
          style={style}
          numberOfLines={1}
          onLayout={(e: LayoutChangeEvent) => { setTextWidth(e.nativeEvent.layout.width) }}
        >{text}</Text>
      </Animated.View>
    </View>
  )
}
