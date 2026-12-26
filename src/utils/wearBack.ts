import { useEffect } from 'react'
import { BackHandler } from 'react-native'

// 统一管理的 Wear 返回栈：后注册的处理器优先响应，返回 true 表示已消费返回事件。
// 避免多个组件各自 BackHandler.addEventListener 时的注册顺序不确定性。
const handlers: Array<() => boolean> = []
let attached = false

const ensureAttached = () => {
  if (attached) return
  attached = true
  BackHandler.addEventListener('hardwareBackPress', () => {
    for (let i = handlers.length - 1; i >= 0; i--) {
      try {
        if (handlers[i]()) return true
      } catch {}
    }
    return false
  })
}

export const useWearBackHandler = (handler: () => boolean, deps: ReadonlyArray<unknown> = []) => {
  useEffect(() => {
    ensureAttached()
    handlers.push(handler)
    return () => {
      const idx = handlers.lastIndexOf(handler)
      if (idx >= 0) handlers.splice(idx, 1)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
