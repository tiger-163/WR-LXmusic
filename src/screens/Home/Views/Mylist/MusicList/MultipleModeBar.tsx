import { useState, forwardRef, useImperativeHandle } from 'react'
import { View } from 'react-native'
import WearCompactButton from '@/components/wear/WearCompactButton'
import { WEAR_COLORS, WEAR_SHAPE } from '@/config/wearM3'

export type SelectMode = 'single' | 'range'

export interface MultipleModeBarProps {
  onSwitchMode: (mode: SelectMode) => void
  onSelectAll: (isAll: boolean) => void
  onExitSelectMode: () => void
  onDownload?: () => void
}
export interface MultipleModeBarType {
  show: () => void
  setVisibleBar: (visible: boolean) => void
  setIsSelectAll: (isAll: boolean) => void
  setSwitchMode: (mode: SelectMode) => void
  exitSelectMode: () => void
}

export default forwardRef<MultipleModeBarType, MultipleModeBarProps>(({ onSelectAll, onSwitchMode, onExitSelectMode, onDownload }, ref) => {
  const [visible, setVisible] = useState(false)
  const [visibleBar, setVisibleBar] = useState(true)
  const [selectMode, setSelectMode] = useState<SelectMode>('single')
  const [isSelectAll, setIsSelectAll] = useState(false)

  useImperativeHandle(ref, () => ({
    show() { setVisible(true); setVisibleBar(true) },
    setVisibleBar(v) { setVisibleBar(v) },
    setIsSelectAll(isAll) { setIsSelectAll(isAll) },
    setSwitchMode(mode) { setSelectMode(mode) },
    exitSelectMode() { setVisible(false); setVisibleBar(true); setSelectMode('single'); setIsSelectAll(false) },
  }))

  if (!visible || !visibleBar) return null

  const handleSelectAll = () => {
    const next = !isSelectAll
    setIsSelectAll(next)
    onSelectAll(next)
  }

  return (
    <View style={{
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 6,
      paddingVertical: 4,
      marginHorizontal: 12,
      marginTop: 4,
      borderRadius: WEAR_SHAPE.large,
      backgroundColor: WEAR_COLORS.surfaceContainerLow,
    }}>
      <WearCompactButton label={global.i18n.t('list_select_single')} variant={selectMode == 'single' ? 'tonal' : 'default'} onPress={() => { setSelectMode('single'); onSwitchMode('single') }} />
      <WearCompactButton label={global.i18n.t('list_select_range')} variant={selectMode == 'range' ? 'tonal' : 'default'} onPress={() => { setSelectMode('range'); onSwitchMode('range') }} />
      <WearCompactButton label={global.i18n.t(isSelectAll ? 'list_select_unall' : 'list_select_all')} onPress={handleSelectAll} />
      {onDownload ? <WearCompactButton label={global.i18n.t('download_action_batch')} onPress={onDownload} /> : null}
      <WearCompactButton label={global.i18n.t('list_select_cancel')} onPress={onExitSelectMode} />
    </View>
  )
})
