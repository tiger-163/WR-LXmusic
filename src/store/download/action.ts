import { state } from './state'
import { getDownloadList, saveDownloadList } from '@/utils/data'

const persist = () => { void saveDownloadList(state.downloadList) }
const notify = () => { global.state_event.downloadListUpdated(state.downloadList) }

// 从存储恢复下载任务；运行中的任务重启后视为失败
export const initDownloadList = async() => {
  if (state.isLoaded) return
  const list = await getDownloadList()
  state.downloadList = list.map(item => item.status == 'run' || item.status == 'waiting'
    ? { ...item, status: 'error', statusText: global.i18n.t('download_app_restarted'), isComplate: false }
    : item)
  state.isLoaded = true
  notify()
}

export const getDownloadTasks = () => state.downloadList

export const getDownloadTask = (id: string) => state.downloadList.find(t => t.id == id)

export const addDownloadTasks = (tasks: LX.Download.ListItem[]) => {
  // 去重：同一首歌+音质已在列表则跳过
  for (const task of tasks) {
    const exists = state.downloadList.some(t =>
      t.metadata.musicInfo.id == task.metadata.musicInfo.id && t.metadata.quality == task.metadata.quality)
    if (!exists) state.downloadList.unshift(task)
  }
  console.log('[HUSK-DL] addDownloadTasks, list length =', state.downloadList.length, JSON.stringify(tasks.map(t => ({ id: t.metadata.musicInfo.id, q: t.metadata.quality }))))
  persist()
  notify()
}

export const updateDownloadTask = (id: string, data: Partial<LX.Download.ListItem>) => {
  const index = state.downloadList.findIndex(t => t.id == id)
  if (index < 0) return
  state.downloadList[index] = { ...state.downloadList[index], ...data }
  persist()
  notify()
}

export const removeDownloadTask = (id: string) => {
  state.downloadList = state.downloadList.filter(t => t.id != id)
  persist()
  notify()
}

export const removeDownloadTasks = (ids: string[]) => {
  state.downloadList = state.downloadList.filter(t => !ids.includes(t.id))
  persist()
  notify()
}

export const clearCompletedTasks = () => {
  state.downloadList = state.downloadList.filter(t => !t.isComplate)
  persist()
  notify()
}
