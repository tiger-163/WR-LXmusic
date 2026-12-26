import { View } from 'react-native'
import Progress from '@/components/player/ProgressBar'
import { useProgress } from '@/store/player/hook'
import { useBufferProgress } from '@/plugins/player'
import WearText from '@/components/wear/WearText'
import { WEAR_COLORS } from '@/config/wearM3'

/** 官方 Wear 媒体进度区：细轨道 + 左右时间标签（原生 12sp） */
export default () => {
  const { maxPlayTimeStr, nowPlayTimeStr, progress, maxPlayTime } = useProgress()
  const buffered = useBufferProgress()

  return (
    <View style={{ width: '100%' }}>
      <Progress progress={progress} duration={maxPlayTime} buffered={buffered} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: -2 }}>
        <WearText variant="bodySmall" color={WEAR_COLORS.onSurfaceVariant}>{nowPlayTimeStr}</WearText>
        <WearText variant="bodySmall" color={WEAR_COLORS.onSurfaceVariant}>{maxPlayTimeStr}</WearText>
      </View>
    </View>
  )
}
