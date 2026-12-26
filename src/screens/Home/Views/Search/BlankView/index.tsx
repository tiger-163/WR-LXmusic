import Text from '@/components/common/Text'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { useTheme } from '@/store/theme/hook'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'
import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { ScrollView, View, useWindowDimensions } from 'react-native'
import HistorySearch, { type HistorySearchType } from './HistorySearch'
import HotSearch, { type HotSearchType } from './HotSearch'

interface BlankViewProps {
  onSearch: (keyword: string) => void
}
type Source = LX.OnlineSource | 'all'

export interface BlankViewType {
  show: (source: Source) => void
}

export default forwardRef<BlankViewType, BlankViewProps>(({ onSearch }, ref) => {
  const [visible, setVisible] = useState(false)
  const hotSearchRef = useRef<HotSearchType>(null)
  const historySearchRef = useRef<HistorySearchType>(null)
  const isShowHotSearch = useSettingValue('search.isShowHotSearch')
  const isShowHistorySearch = useSettingValue('search.isShowHistorySearch')
  const t = useI18n()
  const theme = useTheme()
  const { width: screenW } = useWindowDimensions()
  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)

  const handleShow = (source: Source) => {
    hotSearchRef.current?.show(source)
    historySearchRef.current?.show()
  }

  useImperativeHandle(ref, () => ({
    show(source) {
      if (visible) handleShow(source)
      else {
        setVisible(true)
        requestAnimationFrame(() => { handleShow(source) })
      }
    },
  }), [visible])

  if (!visible) return null
  if (!isShowHotSearch && !isShowHistorySearch) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
        <Text size={18} style={{ textAlign: 'center' }} color={WEAR_COLORS.onSurfaceVariant}>{t('search__welcome')}</Text>
      </View>
    )
  }

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: padH, paddingTop: 4, paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
      {isShowHotSearch ? <HotSearch ref={hotSearchRef} onSearch={onSearch} /> : null}
      {isShowHistorySearch ? <HistorySearch ref={historySearchRef} onSearch={onSearch} /> : null}
    </ScrollView>
  )
})
