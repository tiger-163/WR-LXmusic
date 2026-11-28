import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
import { memo } from 'react'
import { View } from 'react-native'
import { useSettingValue } from '@/store/setting/hook'

import CheckBoxItem from '../../components/CheckBoxItem'

// husk 定制：播放页歌曲下载导出按钮开关（默认关闭）
export default memo(() => {
  const t = useI18n()
  const val = useSettingValue('common.enableMusicExport')
  const update = (enableMusicExport: boolean) => {
    updateSetting({ 'common.enableMusicExport': enableMusicExport })
  }

  return (
    <View style={styles.content}>
      <CheckBoxItem
        check={val}
        label={t('setting_basic_enable_music_export')}
        helpDesc={t('setting_basic_enable_music_export_tip')}
        onChange={update} />
    </View>
  )
})

const styles = createStyle({
  content: {
    marginTop: 5,
    marginBottom: 15,
  },
})
