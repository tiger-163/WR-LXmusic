// husk 定制：Wear Material 3 方屏分支 —— 组件尺寸 token（原生 dp，未经 UI_FORCE_SCALE 放大）。
import { useMemo } from 'react'
import { useWindowDimensions } from 'react-native'
import { WEAR_SHAPE, WEAR_SIZE } from '@/config/wearM3'

export interface WearM3Tokens {
  /** 列表/页面左右边距（官方 5.2% 屏宽） */
  padH: number
  /** 页面底部边距 */
  padV: number
  /** 卡片圆角（CornerLarge = 26） */
  cardRadius: number
  /** 列表项圆角（CornerLarge = 26） */
  itemRadius: number
  /** 按钮圆角（Wear M3 Button 同样为 CornerLarge = 26） */
  pillRadius: number
  /** 最小触控高度（48dp） */
  touchTarget: number
  /** 同组元素间距（4dp） */
  gap: number
  /** 屏宽 */
  width: number
  /** 屏高 */
  height: number
  /** 是否大屏断点（>225dp） */
  isLargeScreen: boolean
}

export const useWearM3Tokens = (): WearM3Tokens => {
  const { width, height } = useWindowDimensions()
  return useMemo(() => ({
    padH: Math.round(width * WEAR_SIZE.screenMarginPct),
    padV: WEAR_SIZE.gapGroup,
    cardRadius: WEAR_SHAPE.large,
    itemRadius: WEAR_SHAPE.large,
    pillRadius: WEAR_SHAPE.large,
    touchTarget: 48,
    gap: WEAR_SIZE.gapSameGroup,
    width,
    height,
    isLargeScreen: width > WEAR_SIZE.largeScreenBreakpoint,
  }), [width, height])
}

/** 是否 WM3 主题（本分支固定为 wear_m3） */
export const isWearM3Theme = (themeId: string): boolean => {
  return themeId == 'wear_m3' || themeId == 'wear_m3_dark'
}

export const getWearM3ThemeId = () => 'wear_m3'
