import { useRef } from 'react'
import Btn from './Btn'
import { useSettingValue } from '@/store/setting/hook'
import MusicExportQualityPopup, { type MusicExportQualityPopupType } from '@/screens/PlayDetail/components/MusicExportQualityPopup'
import { exportCurrentMusic } from '@/core/download'

// husk 定制：设置开启后才显示歌曲导出按钮，点击后选择音质
export default () => {
  const enabled = useSettingValue('common.enableMusicExport')
  const popupRef = useRef<MusicExportQualityPopupType>(null)
  if (!enabled) return null
  return (
    <>
      <Btn icon="download-2" onPress={() => popupRef.current?.show()} />
      <MusicExportQualityPopup ref={popupRef} onSelect={quality => { void exportCurrentMusic(quality) }} />
    </>
  )
}
