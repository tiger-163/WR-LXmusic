import { useEffect, useState } from 'react'
import { getDownloadTasks } from './action'


// husk 定制：不再持有 state 快照（快照会在组件懒加载期间过期导致显示为空）。
// 每次渲染直接从 store 读取最新列表，仅用 forceUpdate 触发重渲染。
export const useDownloadList = () => {
  const [, forceRender] = useState(0)

  useEffect(() => {
    const handleUpdate = () => { forceRender(v => v + 1) }
    global.state_event.on('downloadListUpdated', handleUpdate)
    // 导航切换/页面重新可见时也强制刷新一次，兜底任何漏掉的事件
    global.state_event.on('navActiveIdUpdated', handleUpdate)
    return () => {
      global.state_event.off('downloadListUpdated', handleUpdate)
      global.state_event.off('navActiveIdUpdated', handleUpdate)
    }
  }, [])

  // 返回副本：store 用 unshift 原地修改，引用不变；返回新数组才能触发下游 useMemo/FlatList 刷新
  const list = getDownloadTasks()
  console.log('[HUSK-DL] useDownloadList render, list length =', list.length)
  return [...list]
}
