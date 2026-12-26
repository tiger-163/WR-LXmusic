// husk 定制：Wear M3 风格分支 —— 运行时 UI token 工具。
// 与 src/config/uiStyle.ts（同步读取）配合：这里负责从 React 侧订阅设置变化，
// 并在开启 Wear M3 时给出一套统一的圆屏安全留白 / 大圆角 / 大触控区数值。
// 所有数值都已经过 scaleSizeW/H（含 UI_FORCE_SCALE 1.65），调用方直接使用即可。
import { useMemo } from 'react'
import { useWindowSize } from '@/utils/hooks'
import { useSettingValue } from '@/store/setting/hook'
import { scaleSizeH, scaleSizeW } from '@/utils/pixelRatio'
import { useTheme } from '@/store/theme/hook'
import { WEAR_M3 } from '@/config/uiStyle'

/** 返回当前是否启用 Wear M3（响应设置变化） */
export const useIsWearM3 = (): boolean => {
  const style = useSettingValue('common.uiStyle')
  return style == 'wear_m3'
}

export interface WearM3Tokens {
  /** 是否启用 Wear M3 */
  enabled: boolean
  /** 圆屏安全内缩（px，已缩放），用于 padding 而不是 margin */
  padH: number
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

/**
 * 组件级 token：组件在 render 里调用，返回一组已缩放的数值。
 * 未启用 Wear M3 时返回全 0，使原有样式保持不变。
 */
export const useWearM3Tokens = (): WearM3Tokens => {
  const enabled = useIsWearM3()
  const windowSize = useWindowSize()
  // 圆屏安全区：按当前窗口最短边的 8% 估算（手表的圆形可视区比方形窗口小一圈）
  const minSide = Math.min(windowSize.width, windowSize.height)

  return useMemo(() => {
    if (!enabled) {
      return { enabled: false, padH: 0, padV: 0, cardRadius: 0, itemRadius: 0, pillRadius: 0, touchTarget: 0, gap: 0 }
    }
    const roundInset = Math.round(minSide * 0.08)
    return {
      enabled: true,
      padH: Math.max(scaleSizeW(WEAR_M3.screenPaddingH), roundInset),
      padV: Math.max(scaleSizeH(WEAR_M3.screenPaddingV), roundInset),
      cardRadius: scaleSizeW(WEAR_M3.radiusCard),
      itemRadius: scaleSizeW(WEAR_M3.radiusItem),
      pillRadius: scaleSizeW(WEAR_M3.radiusPill),
      touchTarget: scaleSizeH(WEAR_M3.touchTarget),
      gap: scaleSizeW(WEAR_M3.gap),
    }
  }, [enabled, minSide])
}

/**
 * 非 Hook 版本：给 class / 纯函数场景读取当前主题的 Wear M3 状态
 * （主题启用 Wear M3 时，使用主题色作为强调色）。
 */
export const isWearM3Theme = (themeId: string): boolean => {
  return themeId == 'wear_m3' || themeId == 'wear_m3_dark'
}

/** 主题 helper：Wear M3 启用时切到 M3 亮/暗主题，否则保持当前主题 */
export const getWearM3ThemeId = (isDark: boolean) => (isDark ? 'wear_m3_dark' : 'wear_m3')
