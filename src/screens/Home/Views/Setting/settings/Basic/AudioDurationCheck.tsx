import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
import { memo } from 'react'
import { View } from 'react-native'
import { useSettingValue } from '@/store/setting/hook'

import CheckBoxItem from '../../components/CheckBoxItem'

// husk 定制：音源时长异常检测开关（默认开启）
// checkAudioDurationMismatch：实际时长与搜索时长相差超过 5 秒判定音源损坏
// checkShortAudio：实际时长低于 20 秒判定音源损坏
export default memo(() => {
  const t = useI18n()
  const mismatch = useSettingValue('common.checkAudioDurationMismatch')
  const shortAudio = useSettingValue('common.checkShortAudio')

  return (
    <View style={styles.content}>
      <CheckBoxItem
        check={mismatch}
        label={t('setting_basic_check_audio_duration')}
        helpDesc={t('setting_basic_check_audio_duration_tip')}
        onChange={(val: boolean) => updateSetting({ 'common.checkAudioDurationMismatch': val })} />
      <CheckBoxItem
        check={shortAudio}
        label={t('setting_basic_check_short_audio')}
        helpDesc={t('setting_basic_check_short_audio_tip')}
        onChange={(val: boolean) => updateSetting({ 'common.checkShortAudio': val })} />
    </View>
  )
})

const styles = createStyle({
  content: {
    marginTop: 5,
    marginBottom: 15,
  },
})
