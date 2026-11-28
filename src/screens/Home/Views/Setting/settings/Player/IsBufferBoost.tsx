import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
import { memo } from 'react'
import { View } from 'react-native'
import { useSettingValue } from '@/store/setting/hook'

import CheckBoxItem from '../../components/CheckBoxItem'

// husk 定制：缓冲优选加速开关（默认关闭）
export default memo(() => {
  const t = useI18n()
  const isBufferBoost = useSettingValue('player.isBufferBoost')
  const setBufferBoost = (isBufferBoost: boolean) => {
    updateSetting({ 'player.isBufferBoost': isBufferBoost })
  }

  return (
    <View style={styles.content}>
      <CheckBoxItem
        check={isBufferBoost}
        label={t('setting_player_buffer_boost')}
        helpDesc={t('setting_player_buffer_boost_tip')}
        onChange={setBufferBoost} />
    </View>
  )
})

const styles = createStyle({
  content: {
    marginTop: 5,
  },
})
