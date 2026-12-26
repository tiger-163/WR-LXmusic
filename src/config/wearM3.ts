// husk 定制：Wear M3（Wear Material 3）方屏分支 —— 设计 token（固定启用，无模式开关）。
// 本分支是独立的「Wear M3 方屏」版本：整套界面固定使用本 token + 配套 WM3 亮/暗主题。
//
// 方屏前提：手表屏幕为方形（不是圆屏），因此不做圆形裁切安全区，
// 只使用方屏所需的页面边距、卡片圆角、胶囊按钮与更大的触控区。
// 数值会在 utils/wearM3.ts 里经 scaleSizeW/H（含 UI_FORCE_SCALE）缩放。
export const WEAR_M3 = {
  /** 页面左右边距 */
  screenPaddingH: 12,
  /** 页面底部边距 */
  screenPaddingV: 8,
  /** 卡片圆角（WM3 大圆角卡片） */
  radiusCard: 20,
  /** 列表项圆角 */
  radiusItem: 14,
  /** 胶囊圆角 / 按钮 */
  radiusPill: 999,
  /** 最小触控高度 */
  touchTarget: 44,
  /** 卡片间距 */
  gap: 8,
} as const

/** 本分支固定的主题 ID（亮 / 暗） */
export const WEAR_M3_THEMES = {
  light: 'wear_m3',
  dark: 'wear_m3_dark',
} as const
