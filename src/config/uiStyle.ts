// husk 定制：Wear M3 风格分支。
// 将界面风格作为可切换项（设置 → 外观 → 界面风格），默认保持原样式，
// 启用后统一圆屏留白、大圆角卡片、M3 胶囊按钮与更大的触控区。
// 本文件保持无重型依赖，便于被任意模块/样式工具引用。
import settingState from '@/store/setting/state'

export type UIStyleId = 'default' | 'wear_m3'

/** 是否启用 Wear M3 风格（从设置读取，非响应式，仅用于样式/布局计算） */
export const isWearM3 = (): boolean => settingState.setting['common.uiStyle'] == 'wear_m3'

// Wear M3 设计 token：圆角、间距、触控高度等。
// 这些值会经过 scaleSizeW/H（已含 UI_FORCE_SCALE）在样式层二次缩放。
export const WEAR_M3 = {
  /** 卡片圆角 */
  radiusCard: 20,
  /** 胶囊/按钮圆角 */
  radiusPill: 999,
  /** 列表项圆角 */
  radiusItem: 16,
  /** 页面水平留白（圆屏内缩，百分比语义，实际用 px 计算） */
  screenPaddingH: 14,
  /** 页面垂直留白 */
  screenPaddingV: 10,
  /** 最小触控高度 */
  touchTarget: 40,
  /** 卡片间距 */
  gap: 10,
} as const

// 圆屏安全留白：在 224/240 圆屏上，上下左右需要额外内缩避免内容被圆形裁切。
// 通过窗口宽度估算：安全内缩 ≈ 宽度的 8%（在 Wear M3 开启时生效）。
export const getRoundScreenInset = (width: number, height: number): number => {
  if (!isWearM3()) return 0
  const minSide = Math.min(width, height)
  return Math.round(minSide * 0.08)
}
