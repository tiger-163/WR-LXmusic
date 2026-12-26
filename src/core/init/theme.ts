import { applyTheme, setShouldUseDarkColors } from '@/core/theme'
import { getTheme } from '@/theme/themes/index'
import { setTheme } from '@/core/theme'
import settingState from '@/store/setting/state'
import StatusBar from '@/components/common/StatusBar'

// husk 定制：Wear Material 3 官方深色主题固定启用（手表 OLED 纯黑底 + Primary90 浅紫）。
// 不跟随手机系统亮暗切换，也不允许其它主题把界面切成亮色或花哨背景。
export default async(setting: LX.AppSetting) => {
  setShouldUseDarkColors(true)
  applyTheme(await getTheme())
  StatusBar.setBarStyle('light-content')

  global.state_event.on('themeUpdated', () => {
    StatusBar.setBarStyle('light-content')
  })

  // 任何主题设置变化都收敛回 wear_m3
  global.state_event.on('configUpdated', (keys) => {
    if (!keys.includes('theme.id')) return
    if (settingState.setting['theme.id'] == 'wear_m3') return
    setTheme('wear_m3')
  })

  if (setting['theme.id'] != 'wear_m3') setTheme('wear_m3')
}
