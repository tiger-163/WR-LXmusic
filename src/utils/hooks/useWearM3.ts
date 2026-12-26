import { useEffect, useState } from 'react'
import { useWindowSize } from '@/utils/hooks'
import { WEAR_M3 } from '@/config/uiStyle'
import { scaleSizeH, scaleSizeW } from '@/utils/pixelRatio'
import { useTheme } from '@/store/theme/hook'

/**
 * husk 定制：Wear M3 风格运行时 hook。
 * 返回当前是否启用 Wear M3，以及基于窗口/缩放计算好的布局 token。
 * 组件可据此在不影响默认样式的前提下调整留白、圆角与尺寸。
 */
export const useWearM3 = () => {
  const [enabled, setEnabled] = useState(global.lx.uiStyle == 'wear_m3')

  useEffect(() => {
    const handleUpdate = (keys: Array<keyof LX.AppSetting>) => {
      if (!keys.includes('common.uiStyle')) return
      requestAnimationFrame(() => {
        const next = global.lx.uiStyle == 'wear_m3'
        setEnabled(next)
      })
    }
    global.state_event.on('configUpdated', handleUpdate)
    return () => {
      global.state_event.off('configUpdated', handleUpdate)
    }
  }, [])

  const windowSize = useWindowSize()
  const theme = useTheme()
  const minSide = Math.min(windowSize.width, windowSize.height)
  // 圆屏安全内缩：默认 0；Wear M3 时按当前窗口最短边估算
  const roundInset = enabled ? Math.round(minSide * 0.08) : 0
  const padH = enabled ? Math.max(scaleSizeW(WEAR_M3.screenPaddingH), roundInset) : 0
  const padV = enabled ? Math.max(scaleSizeH(WEAR_M3.screenPaddingV), roundInset) : 0
  const cardRadius = scaleSizeW(WEAR_M3.radiusCard)
  const itemRadius = scaleSizeW(WEAR_M3.radiusItem)
  const pillRadius = scaleSizeW(WEAR_M3.radiusPill)
  const touchTarget = scaleSizeH(WEAR_M3.touchTarget)
  const gap = scaleSizeW(WEAR_M3.gap)

  return {
    enabled,
    theme,
    roundInset,
    padH,
    padV,
    cardRadius,
    itemRadius,
    pillRadius,
    touchTarget,
    gap,
    windowSize,
  }
}
