import { memo } from 'react'
import { View } from 'react-native'
import { pop } from '@/navigation'
import { WearPageHeader } from '@/components/wear'
import commonState from '@/store/common/state'
import { WEAR_COLORS } from '@/config/wearM3'

export default memo(({ musicInfo }: {
  musicInfo: LX.Music.MusicInfo
}) => {
  return (
    <View style={{ backgroundColor: WEAR_COLORS.background }}>
      <WearPageHeader onBack={() => { void pop(commonState.componentIds.comment!) }} title={musicInfo.name} />
    </View>
  )
})
