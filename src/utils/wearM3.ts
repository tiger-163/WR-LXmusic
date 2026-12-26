// husk 定制：Wear M3 方屏分支 —— 统一的 UI 尺寸 token（固定启用，无模式开关）。
// 方屏：不做圆屏安全留白，只保留方屏边距/圆角/触控区。
import { useMemo } from 'react'
import { scaleSizeH, scaleSizeW } from '@/utils/pixelRatio'
import { WEAR_M3, WEAR_M3_THEMES } from '@/config/wearM3'

export interface WearM3Tokens {
  /** 页面左右边距 */
  padH: number
  /** 页面底部边距 */
  padV: number
  /** 卡片圆角 */
  cardRadius: number
  /** 列表项圆角 */
  itemRadius: number
  /** 胶囊圆角 */
  pillRadius: number
  /** 最小触控高度 */
  touchTarget: number
  /** 卡片间距 */
  gap: number
}

/** 组件级 token：数值已缩放（含 UI_FORCE_SCALE），可直接用于 style */
export const useWearM3Tokens = (): WearM3Tokens => {
  return useMemo(() => ({
    padH: scaleSizeW(WEAR_M3.screenPaddingH),
    padV: scaleSizeH(WEAR_M3.screenPaddingV),
    cardRadius: scaleSizeW(WEAR_M3.radiusCard),
    itemRadius: scaleSizeW(WEAR_M3.radiusItem),
    pillRadius: scaleSizeW(WEAR_M3.radiusPill),
    touchTarget: scaleSizeH(WEAR_M3.touchTarget),
    gap: scaleSizeW(WEAR_M3.gap),
  }), [])
}

/** 是否 WM3 主题（本分支固定为 WM3 亮/暗主题） */
export const isWearM3Theme = (themeId: string): boolean => {
  return themeId == WEAR_M3_THEMES.light || themeId == WEAR_M3_THEMES.dark
}

/** 获取当前亮暗模式对应的 WM3 主题 ID */
export const getWearM3ThemeId = (isDark: boolean) => (isDark ? WEAR_M3_THEMES.dark : WEAR_M3_THEMES.light)
