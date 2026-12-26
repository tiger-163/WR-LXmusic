import { useState, forwardRef, useImperativeHandle } from 'react'
import { View } from 'react-native'
import WearCompactButton from '@/components/wear/WearCompactButton'
import { WEAR_COLORS, WEAR_SHAPE } from '@/config/wearM3'

export type SelectMode = 'single' | 'range'
// 多选栏改为文档流内嵌面板，列表底部无需再预留绝对定位遮挡高度
export const MULTI_SELECT_BAR_HEIGHT = 0

export interface MultipleModeBarProps {
  onSwitchMode: (mode: SelectMode) => void
  onSelectAll: (isAll: boolean) => void
  onExitSelectMode: () => void
  onDownload?: () => void
}
export interface MultipleModeBarType {
  show: () => void
  setIsSelectAll: (isAll: boolean) => void
  setSwitchMode: (mode: SelectMode) => void
  exitSelectMode: () => void
}

export default forwardRef<MultipleModeBarType, MultipleModeBarProps>(({ onSelectAll, onSwitchMode, onExitSelectMode, onDownload }, ref) => {
  const [visible, setVisible] = useState(false)
  const [selectMode, setSelectMode] = useState<SelectMode>('single')
  const [isSelectAll, setIsSelectAll] = useState(false)

  useImperativeHandle(ref, () => ({
    show() { setVisible(true) },
    setIsSelectAll(isAll) { setIsSelectAll(isAll) },
    setSwitchMode(mode) { setSelectMode(mode) },
    exitSelectMode() { setVisible(false); setSelectMode('single'); setIsSelectAll(false) },
  }))

  if (!visible) return null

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
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginHorizontal: 12,
      marginBottom: 6,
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
