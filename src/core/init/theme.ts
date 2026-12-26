
import { getAppearance, getIsSupportedAutoTheme, onAppearanceChange } from '@/utils/tools'
import { setShouldUseDarkColors, applyTheme } from '@/core/theme'
import { getTheme } from '@/theme/themes/index'
import { setTheme } from '@/core/theme'
import settingState from '@/store/setting/state'
import themeState from '@/store/theme/state'
import StatusBar from '@/components/common/StatusBar'
// import { Dimensions, PixelRatio } from 'react-native'


export default async(setting: LX.AppSetting) => {
  if (getIsSupportedAutoTheme()) {
    setShouldUseDarkColors(getAppearance() == 'dark')

    onAppearanceChange(color => {
      setShouldUseDarkColors((color ?? 'light') == 'dark')
      if (settingState.setting['common.isAutoTheme']) void getTheme().then(applyTheme)
    })
  }

  applyTheme(await getTheme())

  global.state_event.on('themeUpdated', (theme) => {
    StatusBar.setBarStyle(theme.isDark ? 'light-content' : 'dark-content')
  })

  // husk 定制：Wear M3 界面风格与主题联动。
  // 开启/关闭 Wear M3 时自动切换到配套的 M3 亮/暗主题；切回原样式时退出 M3 主题。
  global.state_event.on('configUpdated', (keys, setting) => {
    if (!keys.includes('common.uiStyle')) return
    const isWear = setting['common.uiStyle'] == 'wear_m3' || settingState.setting['common.uiStyle'] == 'wear_m3'
    const themeId = settingState.setting['theme.id']
    const isM3Theme = themeId == 'wear_m3' || themeId == 'wear_m3_dark'
    if (isWear && !isM3Theme) {
      setTheme(themeState.shouldUseDarkColors ? 'wear_m3_dark' : 'wear_m3')
    } else if (!isWear && isM3Theme) {
      setTheme(themeState.shouldUseDarkColors ? 'black' : 'green')
    }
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
