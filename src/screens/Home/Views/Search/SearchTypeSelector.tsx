import { useEffect, useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import { type SearchType } from '@/store/search/state'
import { useI18n } from '@/lang'
import { getSearchSetting } from '@/utils/data'
import WearButton from '@/components/wear/WearButton'
import { WEAR_SIZE } from '@/config/wearM3'

const SEARCH_TYPE_LIST = ['music', 'songlist'] as const

export default () => {
  const t = useI18n()
  const [type, setType] = useState<SearchType>('music')
  const { width: screenW } = useWindowDimensions()

  useEffect(() => {
    void getSearchSetting().then(info => {
      setType(info.type)
    })
  }, [])

  const handleTypeChange = (next: SearchType) => {
    if (next == type) return
    setType(next)
    global.app_event.searchTypeChanged(next)
  }

  return (
    <View style={{ flexDirection: 'row', paddingHorizontal: Math.round(screenW * WEAR_SIZE.screenMarginPct) - 3, marginBottom: 2 }}>
      {SEARCH_TYPE_LIST.map(id => (
        <WearButton
          key={id}
          label={t(`search_type_${id}`)}
          variant={type == id ? 'tonal' : 'default'}
          minHeight={40}
          onPress={() => handleTypeChange(id)}
          style={{ flex: 1, marginHorizontal: 3 }}
        />
      ))}
    </View>
  )
}
