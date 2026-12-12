import { state } from './state'
import { getDownloadList, saveDownloadList } from '@/utils/data'
import { moveFile, existsFile } from '@/utils/fs'

const persist = () => { void saveDownloadList(state.downloadList) }
const notify = () => { global.state_event.downloadListUpdated(state.downloadList) }

// husk 定制：旧版本下载目录含冒号（WR:LXmusic），部分播放器/文件管理器无法
// 正确解析该路径。v1.10.14 起改为 WR-LXmusic。这里在恢复任务时把旧任务的
// filePath 迁移到新目录，并尝试把磁盘上的旧文件一并搬过去，保证旧下载仍能
// 用本地文件正常播放（而不是走网络重新取链）。
const LEGACY_DIR = 'WR:LXmusic'
const NEW_DIR = 'WR-LXmusic'
const migrateLegacyPaths = async(list: LX.Download.ListItem[]): Promise<LX.Download.ListItem[]> => {
  // 每个旧路径尝试迁移，只有「目标已存在」或「旧文件成功搬到新目录」才改用新路径；
  // 搬移失败则保留旧路径，避免记录指向不存在的新文件。
  return Promise.all(list.map(async(item) => {
    const filePath = item.metadata?.filePath
    if (!filePath || !filePath.includes(LEGACY_DIR)) return item
    const newPath = filePath.replace(LEGACY_DIR, NEW_DIR)
    try {
      if (await existsFile(newPath)) {
        return { ...item, metadata: { ...item.metadata, filePath: newPath } }
      }
      if (await existsFile(filePath)) {
        await moveFile(filePath, newPath)
        return { ...item, metadata: { ...item.metadata, filePath: newPath } }
      }
      // 旧文件也不存在：元数据仍指向旧路径，播放时按「源文件不存在」处理即可
      return item
    } catch (err) {
      console.warn('migrate downloaded file failed:', filePath, '->', newPath, err)
      return item
    }
  }))
}

// 从存储恢复下载任务；运行中的任务重启后视为失败
export const initDownloadList = async() => {
  if (state.isLoaded) return
  let list = await getDownloadList()
  try {
    list = await migrateLegacyPaths(list)
  } catch (err) {
    console.warn('migrate legacy download paths failed:', err)
  }
  state.downloadList = list.map(item => item.status == 'run' || item.status == 'waiting'
    ? { ...item, status: 'error', statusText: global.i18n.t('download_app_restarted'), isComplate: false }
    : item)
  state.isLoaded = true
  persist()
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
