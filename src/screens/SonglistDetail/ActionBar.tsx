import { memo } from 'react'
import { View } from 'react-native'
import WearButton from '@/components/wear/WearButton'
import { handleCollect, handlePlay } from './listAction'
import songlistState from '@/store/songlist/state'
import { useI18n } from '@/lang'
import { useListInfo } from './state'

export default memo(() => {
  const t = useI18n()
  const info = useListInfo()

  const handlePlayAll = () => {
    if (!songlistState.listDetailInfo.info.name) return
    void handlePlay(info.id, info.source, songlistState.listDetailInfo.list)
  }

  const handleCollection = () => {
    if (!songlistState.listDetailInfo.info.name) return
    void handleCollect(info.id, info.source, songlistState.listDetailInfo.info.name || info.name)
  }

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, marginHorizontal: -3 }}>
      <WearButton
        icon="love"
        label={t('collect_songlist')}
        minHeight={44}
        onPress={handleCollection}
        style={{ flex: 1, marginHorizontal: 3 }}
      />
      <WearButton
        icon="play"
        label={t('play_all')}
        variant="primary"
        minHeight={44}
        onPress={handlePlayAll}
        style={{ flex: 1, marginHorizontal: 3 }}
      />
    </View>
  )
})
