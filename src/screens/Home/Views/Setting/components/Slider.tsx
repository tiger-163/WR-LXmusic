
import { memo } from 'react'

import Slider, { type SliderProps } from '@react-native-community/slider'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'
import { useWearM3Tokens } from '@/utils/wearM3'

export type {
  SliderProps,
}

export default memo(({ value, minimumValue, maximumValue, onSlidingStart, onSlidingComplete, onValueChange, step }: SliderProps) => {
  const theme = useTheme()
  const wear = useWearM3Tokens()

  return (
    <Slider
      value={value}
      style={{ ...styles.slider, ...{ height: Math.max(40, wear.touchTarget) } }}
      minimumValue={minimumValue}
      maximumValue={maximumValue}
      minimumTrackTintColor={'#E9DDFF'}
      maximumTrackTintColor={'#494453'}
      thumbTintColor={'#E9DDFF'}
      onSlidingStart={onSlidingStart}
      onSlidingComplete={onSlidingComplete}
      onValueChange={onValueChange}
      step={step}
    />
  )
})


const styles = createStyle({
  slider: {
    flexShrink: 0,
    flexGrow: 1,
    // width: '100%',
    maxWidth: 300,
    height: 40,
    marginTop: 0,
  },
})
