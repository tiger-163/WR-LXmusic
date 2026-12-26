import { memo, useEffect, useState } from 'react'
import WearText from './WearText'
import { WEAR_COLORS } from '@/config/wearM3'

const formatTime = () => {
  const now = new Date()
  const h = now.getHours().toString().padStart(2, '0')
  const m = now.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

/** 官方 Wear TimeText（ArcMedium 样式，顶部居中显示当前时间） */
export default memo(() => {
  const [time, setTime] = useState(formatTime)

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(prev => {
        const next = formatTime()
        return prev == next ? prev : next
      })
    }, 10000)
    return () => clearInterval(timer)
  }, [])

  return (
    <WearText variant="arcMedium" color={WEAR_COLORS.onSurfaceVariant} style={{ textAlign: 'center' }}>
      {time}
    </WearText>
  )
})
