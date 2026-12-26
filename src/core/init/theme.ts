
import { getAppearance, getIsSupportedAutoTheme, onAppearanceChange } from '@/utils/tools'
import { setShouldUseDarkColors, applyTheme } from '@/core/theme'
import { getTheme } from '@/theme/themes/index'
import { setTheme } from '@/core/theme'
import settingState from '@/store/setting/state'
import themeState from '@/store/theme/state'
import StatusBar from '@/components/common/StatusBar'
import { WEAR_M3_THEMES } from '@/config/wearM3'
// import { Dimensions, PixelRatio } from 'react-native'

// husk 定制：Wear M3 方屏分支固定使用配套的 WM3 亮/暗主题（无界面风格切换开关）。
// 主题随系统/应用外观在 WM3 亮色与 WM3 暗色之间切换，不再提供其它主题。
export default async(setting: LX.AppSetting) => {
  if (getIsSupportedAutoTheme()) {
    setShouldUseDarkColors(getAppearance() == 'dark')

    onAppearanceChange(color => {
      const isDark = (color ?? 'light') == 'dark'
      setShouldUseDarkColors(isDark)
      if (themeState.theme.isDark != isDark) setTheme(isDark ? WEAR_M3_THEMES.dark : WEAR_M3_THEMES.light)
    })
  }

  const currentThemeId = setting['theme.id']
  if (currentThemeId != WEAR_M3_THEMES.light && currentThemeId != WEAR_M3_THEMES.dark) {
    setTheme(themeState.shouldUseDarkColors ? WEAR_M3_THEMES.dark : WEAR_M3_THEMES.light)
  }

  applyTheme(await getTheme())

  global.state_event.on('themeUpdated', (theme) => {
    StatusBar.setBarStyle(theme.isDark ? 'light-content' : 'dark-content')
  })

  // 任何主题设置变化都把主题收敛回 WM3 亮/暗主题
  global.state_event.on('configUpdated', (keys) => {
    if (!keys.includes('theme.id')) return
    const themeId = settingState.setting['theme.id']
    if (themeId == WEAR_M3_THEMES.light || themeId == WEAR_M3_THEMES.dark) return
    setTheme(themeState.shouldUseDarkColors ? WEAR_M3_THEMES.dark : WEAR_M3_THEMES.light)
  })
  // onDimensionChange(({ window }) => {
  //   let screenW = window.width
  //   let screenH = window.height
  //   if (screenW > screenH) {
  //     const temp = screenW
  //     screenW = screenH
  //     screenH = temp
  //   }
  //   global.lx.windowInfo.screenW = screenW
  //   global.lx.windowInfo.screenH = screenH
  //   global.lx.windowInfo.screenPxW = PixelRatio.getPixelSizeForLayoutSize(screenW)
  //   global.lx.windowInfo.screenPxH = PixelRatio.getPixelSizeForLayoutSize(screenH)
  //   console.log('change', global.lx.windowInfo)
  // })
}
