import { memo, useCallback } from 'react'
import { View } from 'react-native'

import CheckBox from '@/components/common/CheckBox'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'

type UIStyle = LX.AppSetting['common.uiStyle']

/**
 * husk 定制：界面风格切换（默认 / Wear M3）。
 * 切换为 Wear M3 时自动套用配套的 Wear M3 主题（亮/暗随当前主题模式），
 * 切回默认时如果当前仍是 Wear M3 主题，则退回原默认主题。
 */
export default memo(() => {
  const t = useI18n()
  const theme = useTheme()
  const uiStyle = useSettingValue('common.uiStyle')

  const setStyle = useCallback((style: UIStyle) => {
    if (style == uiStyle) return
    // 主题联动由 core/init/theme.ts 的 configUpdated 监听统一处理（含亮/暗自动切换）
    updateSetting({ 'common.uiStyle': style })
  }, [uiStyle])

  const options: Array<{ id: UIStyle, label: string }> = [
    { id: 'default', label: t('setting_basic_ui_style_default') },
    { id: 'wear_m3', label: t('setting_basic_ui_style_wear_m3') },
  ]

  return (
    <View style={styles.container}>
      <Text style={styles.title} size={14} color={theme['c-primary-font']}>{t('setting_basic_ui_style')}</Text>
      <View style={styles.list}>
        {
          options.map(({ id, label }) => (
            <CheckBox
              key={id}
              marginBottom={3}
              check={uiStyle == id}
              label={label}
              onChange={() => { setStyle(id) }}
              need
            />
          ))
        }
      </View>
      <Text style={styles.tip} size={11} color={theme['c-500']}>{t('setting_basic_ui_style_tip')}</Text>
    </View>
  )
})

const styles = createStyle({
  container: {
    marginTop: 5,
    marginBottom: 15,
  },
  title: {
    paddingLeft: 25,
    marginBottom: 8,
  },
  list: {
    paddingLeft: 25,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tip: {
    paddingLeft: 25,
    paddingRight: 15,
    marginTop: 4,
  },
})
