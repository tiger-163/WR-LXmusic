// husk 定制：Wear Material 3（Google 官方手表端 Material 3）设计 Token。
// 数值来源：androidx.wear.compose.material3.tokens（TypeScaleTokens / ShapeTokens /
// FilledButtonTokens / CompactButtonTokens / IconButtonTokens / SwitchButtonTokens /
// ColorTokens / PaletteTokens）及 developer.android.com Wear M3 组件规范。
//
// 注意：所有尺寸均为原生 dp，文字均为原生 sp（不经过 scaleSizeW/H 与 setSpText 放大），
// 直接在 React Native style 中使用。

/** 官方 Wear Material 3 默认深色色板（ColorTokens + PaletteTokens，Wear 默认即深色 OLED 主题） */
export const WEAR_COLORS = {
  background: 'rgb(0, 0, 0)', // Neutral0
  onBackground: 'rgb(255, 255, 255)', // Neutral100

  surfaceContainerLow: 'rgb(39, 36, 48)', // Neutral15
  surfaceContainer: 'rgb(51, 46, 60)', // Neutral20 —— Button / Chip / Card 默认容器
  surfaceContainerHigh: 'rgb(73, 68, 83)', // Neutral30

  onSurface: 'rgb(246, 237, 255)', // Neutral95
  onSurfaceVariant: 'rgb(202, 196, 208)', // NeutralVariant80

  outline: 'rgb(148, 143, 154)', // NeutralVariant60
  outlineVariant: 'rgb(97, 93, 103)', // NeutralVariant40

  primary: 'rgb(233, 221, 255)', // Primary90
  primaryDim: 'rgb(208, 188, 255)', // Primary80
  onPrimary: 'rgb(33, 15, 72)', // Primary10
  primaryContainer: 'rgb(77, 61, 118)', // Primary30
  onPrimaryContainer: 'rgb(246, 237, 255)', // Primary95

  secondary: 'rgb(222, 224, 255)', // Secondary90
  secondaryContainer: 'rgb(58, 67, 118)', // Secondary30
  onSecondary: 'rgb(12, 22, 73)', // Secondary10
  onSecondaryContainer: 'rgb(240, 239, 255)', // Secondary95

  tertiary: 'rgb(255, 220, 194)', // Tertiary90
  tertiaryContainer: 'rgb(108, 58, 3)', // Tertiary30
  onTertiary: 'rgb(46, 21, 0)', // Tertiary10
  onTertiaryContainer: 'rgb(255, 238, 226)', // Tertiary95

  error: 'rgb(242, 184, 181)', // Error80
  errorContainer: 'rgb(140, 29, 24)', // Error30
  onError: 'rgb(65, 14, 11)', // Error10
} as const

/** 官方 Wear TypeScaleTokens（Wear 专用字号，非手机 M3 字号；字重映射为 RN 支持的档位） */
export const WEAR_TYPE = {
  displayLarge: { fontSize: 40, lineHeight: 44, fontWeight: '500' as const, letterSpacing: 0 },
  displayMedium: { fontSize: 30, lineHeight: 34, fontWeight: '500' as const, letterSpacing: 0 },
  displaySmall: { fontSize: 24, lineHeight: 26, fontWeight: '500' as const, letterSpacing: 0 },
  titleLarge: { fontSize: 18, lineHeight: 20, fontWeight: '500' as const, letterSpacing: 0.2 },
  titleMedium: { fontSize: 16, lineHeight: 18, fontWeight: '600' as const, letterSpacing: 0.4 },
  titleSmall: { fontSize: 14, lineHeight: 16, fontWeight: '500' as const, letterSpacing: 0.2 },
  labelLarge: { fontSize: 20, lineHeight: 22, fontWeight: '500' as const, letterSpacing: 0 },
  labelMedium: { fontSize: 15, lineHeight: 18, fontWeight: '500' as const, letterSpacing: 0.2 },
  labelSmall: { fontSize: 13, lineHeight: 16, fontWeight: '500' as const, letterSpacing: 0.2 },
  bodyLarge: { fontSize: 16, lineHeight: 18, fontWeight: '400' as const, letterSpacing: 0 },
  bodyMedium: { fontSize: 14, lineHeight: 16, fontWeight: '400' as const, letterSpacing: 0 },
  bodySmall: { fontSize: 12, lineHeight: 14, fontWeight: '500' as const, letterSpacing: 0 },
  bodyExtraSmall: { fontSize: 10, lineHeight: 12, fontWeight: '500' as const, letterSpacing: 0 },
  /** TimeText 默认样式（ArcMedium） */
  arcMedium: { fontSize: 15, lineHeight: 18, fontWeight: '600' as const, letterSpacing: 0.4 },
} as const

export type WearTypeToken = keyof typeof WEAR_TYPE

/** 官方 ShapeTokens */
export const WEAR_SHAPE = {
  extraSmall: 4,
  small: 8,
  medium: 18,
  /** CornerLarge：Button / Card / SwitchButton / List 行默认圆角（26dp，非手机小圆角也非全胶囊） */
  large: 26,
  extraLarge: 36,
  full: 999,
} as const

/** 官方组件尺寸与布局边距 */
export const WEAR_SIZE = {
  /** Button：高 52、圆角 26、图标 26、主标签 LabelMedium、副标签 LabelSmall、水平内边距 14、图标间距 6 */
  buttonHeight: 52,
  buttonRadius: WEAR_SHAPE.large,
  buttonIcon: 26,
  buttonPaddingH: 14,
  buttonPaddingV: 6,
  buttonIconGap: 6,
  /** CompactButton：视觉高 32（触控外扩至 ≥48）、圆角 18、图标 20 */
  compactButtonHeight: 32,
  compactButtonRadius: WEAR_SHAPE.medium,
  compactButtonIcon: 20,
  /** IconButton：S=48、M=52、L=60，圆形 */
  iconButtonS: 48,
  iconButtonM: 52,
  iconButtonL: 60,
  /** SwitchButton：最小高 52、圆角 26 */
  switchButtonHeight: 52,
  switchTrackWidth: 36,
  switchTrackHeight: 22,
  switchThumbSize: 16,
  /** ListHeader：高 48，TitleMedium */
  listHeaderHeight: 48,
  /** Lists：同组间距 4dp、组间 8dp、标题与内容 12dp、分节 16dp */
  gapSameGroup: 4,
  gapGroup: 8,
  gapHeaderContent: 12,
  gapSection: 16,
  /** 左右外边距占屏宽比例（官方 Lists 统一 5.2%） */
  screenMarginPct: 0.052,
  /** 标题额外内边距比例 7.3% */
  headerMarginPct: 0.073,
  /** 媒体控制：主播放键 <225dp 为 60dp，>225dp 为 72dp */
  largeScreenBreakpoint: 225,
  playButtonSmall: 60,
  playButtonLarge: 72,
  mediaSideButton: 48,
} as const

// 兼容旧引用（已废弃手机式数值，保留字段名映射到官方 Wear 数值）
export const WEAR_M3 = {
  screenPaddingH: 16,
  screenPaddingV: 8,
  radiusCard: WEAR_SHAPE.large,
  radiusItem: WEAR_SHAPE.large,
  radiusPill: WEAR_SHAPE.large,
  touchTarget: 48,
  gap: WEAR_SIZE.gapSameGroup,
} as const

export const WEAR_M3_THEMES = {
  light: 'wear_m3',
  dark: 'wear_m3',
  official: 'wear_m3',
} as const
