/* eslint-disable @typescript-eslint/no-var-requires */
import { getUserTheme, saveUserTheme } from '@/utils/data'
import themes from '@/theme/themes/themes'
import settingState from '@/store/setting/state'
import { isUrl } from '@/utils'
import { privateStorageDirectoryPath } from '@/utils/fs'
import { type ImageSourcePropType } from 'react-native'

export const BG_IMAGES = {
  'china_ink.jpg': require('./images/china_ink.jpg') as ImageSourcePropType,
  'jqbg.jpg': require('./images/jqbg.jpg') as ImageSourcePropType,
  'landingMoon.png': require('./images/landingMoon2.png') as ImageSourcePropType,
  'myzcbg.jpg': require('./images/myzcbg.jpg') as ImageSourcePropType,
  'xnkl.png': require('./images/xnkl.png') as ImageSourcePropType,
} as const


let userThemes: LX.Theme[]
export const getAllThemes = async() => {
  // eslint-disable-next-line require-atomic-updates
  userThemes ??= await getUserTheme()
  return {
    themes,
    userThemes,
    dataPath: privateStorageDirectoryPath + '/theme_images',
  }
}

export const saveTheme = async(theme: LX.Theme) => {
  const targetTheme = userThemes.find(t => t.id === theme.id)
  if (targetTheme) Object.assign(targetTheme, theme)
  else userThemes.push(theme)
  await saveUserTheme(userThemes)
}

export const removeTheme = async(id: string) => {
  const index = userThemes.findIndex(t => t.id === id)
  if (index < 0) return
  userThemes.splice(index, 1)
  await saveUserTheme(userThemes)
}

export type LocalTheme = typeof themes[number]
type ColorsKey = keyof LX.Theme['config']['themeColors']
type ExtInfoKey = keyof LX.Theme['config']['extInfo']
const varColorRxp = /^var\((.+)\)$/
export const buildActiveThemeColors = (theme: LX.Theme): LX.ActiveTheme => {
  let bgImg: ImageSourcePropType | undefined
  if (theme.isCustom) {
    if (theme.config.extInfo['bg-image']) {
      theme.config.extInfo['bg-image'] =
        isUrl(theme.config.extInfo['bg-image'])
          ? theme.config.extInfo['bg-image']
          : `${privateStorageDirectoryPath}/theme_images/${theme.config.extInfo['bg-image']}`
    }
  } else {
    const extInfo = (theme as LocalTheme).config.extInfo
    if (extInfo['bg-image']) {
      if (!theme.isDark || !settingState.setting['theme.hideBgDark']) bgImg = BG_IMAGES[extInfo['bg-image'] as keyof typeof BG_IMAGES]
    }
  }

  theme.config.extInfo = { ...theme.config.extInfo }

  for (const [k, v] of Object.entries(theme.config.extInfo) as Array<[ExtInfoKey, LX.Theme['config']['extInfo'][ExtInfoKey]]>) {
    if (!v.startsWith('var(')) continue
    theme.config.extInfo[k] = theme.config.themeColors[v.replace(varColorRxp, '$1') as ColorsKey]
  }

  const isWear = theme.id == 'wear_m3' || theme.id == 'wear_m3_dark'
  return {
    id: theme.id,
    name: isWear ? 'Wear Material 3' : theme.name,
    isDark: isWear ? true : theme.isDark,
    ...theme.config.themeColors,
    ...theme.config.extInfo,
    'c-font': theme.config.themeColors['c-850'],
    'c-font-label': theme.config.themeColors['c-450'],
    'c-primary-font': theme.config.themeColors['c-primary'],
    'c-primary-font-hover': theme.config.themeColors['c-primary-alpha-300'],
    'c-primary-font-active': theme.config.themeColors['c-primary-dark-100-alpha-200'],
    'c-primary-background': theme.config.themeColors['c-primary-light-400-alpha-700'],
    'c-primary-background-hover': theme.config.themeColors['c-primary-light-300-alpha-800'],
    'c-primary-background-active': theme.config.themeColors['c-primary-light-100-alpha-800'],
    'c-primary-input-background': theme.config.themeColors['c-primary-light-400-alpha-700'],
    'c-button-font': theme.config.themeColors['c-primary-alpha-100'],
    'c-button-font-selected': theme.config.themeColors['c-primary-dark-100-alpha-100'],
    'c-button-background': theme.config.themeColors['c-primary-light-400-alpha-700'],
    'c-button-background-selected': theme.config.themeColors['c-primary-alpha-600'],
    'c-button-background-hover': theme.config.themeColors['c-primary-light-300-alpha-600'],
    'c-button-background-active': theme.config.themeColors['c-primary-light-100-alpha-600'],
    'c-list-header-border-bottom': theme.config.themeColors['c-primary-alpha-900'],
    'c-content-background': theme.config.themeColors['c-primary-light-1000'],
    'c-border-background': theme.config.themeColors['c-primary-light-100-alpha-700'],
    'bg-image': isWear ? undefined : bgImg,
    // husk 定制：Wear Material 3 官方深色色板映射（让全部存量组件也走官方 Token）
    ...(isWear ? {
      'c-content-background': 'rgb(0, 0, 0)',
      'c-main-background': 'rgb(0, 0, 0)',
      'c-app-background': 'rgb(0, 0, 0)',
      'c-font': 'rgb(246, 237, 255)',
      'c-font-label': 'rgb(202, 196, 208)',
      'c-primary': 'rgb(233, 221, 255)',
      'c-theme': 'rgb(233, 221, 255)',
      'c-primary-light-100': 'rgb(33, 15, 72)',
      'c-primary-light-1000': 'rgb(246, 237, 255)',
      'c-primary-dark-100': 'rgb(233, 221, 255)',
      'c-primary-alpha-500': 'rgba(233, 221, 255, 0.6)',
      'c-primary-alpha-600': 'rgba(233, 221, 255, 0.5)',
      'c-primary-alpha-700': 'rgba(233, 221, 255, 0.35)',
      'c-primary-alpha-900': 'rgba(233, 221, 255, 0.15)',
      'c-primary-light-300-alpha-800': 'rgba(77, 61, 118, 0.8)',
      'c-primary-light-400-alpha-700': 'rgba(51, 46, 60, 0.7)',
      'c-primary-light-100-alpha-100': 'rgba(39, 36, 48, 0.9)',
      'c-primary-light-100-alpha-700': 'rgba(51, 46, 60, 0.7)',
      'c-primary-dark-500-alpha-500': 'rgba(202, 196, 208, 0.6)',
      'c-primary-dark-200-alpha-600': 'rgba(73, 68, 83, 0.5)',
      'c-primary-font': 'rgb(233, 221, 255)',
      'c-primary-font-hover': 'rgb(208, 188, 255)',
      'c-primary-font-active': 'rgb(233, 221, 255)',
      'c-primary-background': 'rgb(77, 61, 118)',
      'c-primary-background-hover': 'rgb(73, 68, 83)',
      'c-primary-background-active': 'rgb(77, 61, 118)',
      'c-primary-input-background': 'rgb(51, 46, 60)',
      'c-button-font': 'rgb(246, 237, 255)',
      'c-button-font-selected': 'rgb(246, 237, 255)',
      'c-button-background': 'rgb(51, 46, 60)',
      'c-button-background-selected': 'rgb(77, 61, 118)',
      'c-button-background-hover': 'rgb(73, 68, 83)',
      'c-button-background-active': 'rgb(73, 68, 83)',
      'c-list-header-border-bottom': 'rgba(0,0,0,0)',
      'c-border-background': 'rgb(97, 93, 103)',
      'c-850': 'rgb(246, 237, 255)',
      'c-800': 'rgb(246, 237, 255)',
      'c-750': 'rgb(202, 196, 208)',
      'c-700': 'rgb(202, 196, 208)',
      'c-600': 'rgb(202, 196, 208)',
      'c-500': 'rgb(202, 196, 208)',
      'c-450': 'rgb(202, 196, 208)',
      'c-400': 'rgb(202, 196, 208)',
      'c-350': 'rgb(202, 196, 208)',
      'c-300': 'rgb(202, 196, 208)',
      'c-250': 'rgb(202, 196, 208)',
      'c-1000': 'rgb(246, 237, 255)',
    } : null),
  } as const
}


// const copyTheme = (theme: LX.Theme): LX.Theme => {
//   return {
//     ...theme,
//     config: {
//       ...theme.config,
//       extInfo: { ...theme.config.extInfo },
//       themeColors: { ...theme.config.themeColors },
//     },
//   }
// }
// type IDS = LocalTheme['id']
export const getTheme = async() => {
  // husk 定制：Wear M3 分支固定使用官方 Wear Material 3 深色主题（避免自动深色/新年皮肤切走）
  const theme = themes.find(t => t.id == 'wear_m3') as LocalTheme
  return theme
}
