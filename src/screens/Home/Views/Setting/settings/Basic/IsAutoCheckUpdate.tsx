import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
import { memo } from 'react'
import { View } from 'react-native'
import { useSettingValue } from '@/store/setting/hook'

import CheckBoxItem from '../../components/CheckBoxItem'

// husk 修改版：启动时自动检测官方仓库更新的开关（默认关闭）
export default memo(() => {
  const t = useI18n()
  const val = useSettingValue('common.isAutoCheckUpdate')
  const update = (isAutoCheckUpdate: boolean) => {
    updateSetting({ 'common.isAutoCheckUpdate': isAutoCheckUpdate })
  }

  return (
    <View style={styles.content}>
      <CheckBoxItem
        check={val}
        label={t('setting_basic_auto_check_update')}
        helpDesc={t('setting_basic_auto_check_update_tip')}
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
