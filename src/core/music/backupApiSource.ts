// husk 定制：备用音源脚本回退
// 当当前音源无法获取歌曲链接时，按用户配置的顺序，临时静默切换到备用脚本重试取链，
// 成功后恢复原音源。原生脚本引擎为单例，故用串行锁避免并发切换互相干扰。
import settingState from '@/store/setting/state'
import musicSdk from '@/utils/musicSdk'
import { toOldMusicInfo } from '@/utils'
import { apis } from '@/utils/musicSdk/api-source'
import { requestMsg } from '@/utils/message'
import { setUserApi, setSilentSwitch } from '@/core/userApi'
import { setGettingUrlStatus } from '@/core/player/playStatus'


// 串行锁：同一时刻只允许一个回退流程切换脚本
let backupTaskQueue: Promise<unknown> = Promise.resolve()
const runExclusive = <T>(task: () => Promise<T>): Promise<T> => {
  const result = backupTaskQueue.then(task, task)
  backupTaskQueue = result.then(() => undefined, () => undefined)
  return result
}

// 重建 apiInitPromise 并等待脚本初始化完成的辅助
const resetInitPromise = () => {
  global.lx.apiInitPromise[0] = new Promise<boolean>(resolve => {
    global.lx.apiInitPromise[1] = false
    global.lx.apiInitPromise[2] = (result: boolean) => {
      global.lx.apiInitPromise[1] = true
      resolve(result)
    }
  })
}

// 静默切换到指定脚本，等待其初始化完成，返回是否成功
const switchToApi = async(apiId: string, timeoutMs = 15000): Promise<boolean> => {
  resetInitPromise()

  // 临时改写设置中的 apiSource（不触发 configUpdated / 不持久化），
  // 使 apis() 与 handleStateChange 守卫均指向目标脚本
  settingState.setting['common.apiSource'] = apiId

  if (/^user_api/.test(apiId)) {
    try {
      await setUserApi(apiId)
    } catch (err) {
      console.log('backup switch setUserApi failed:', err)
      if (!global.lx.apiInitPromise[1]) global.lx.apiInitPromise[2](false)
    }
  } else {
    // 非脚本源（正常不会出现在备用列表，兜底处理）
    // @ts-expect-error
    global.lx.qualityList = musicSdk.supportQuality[apiId] ?? {}
    if (!global.lx.apiInitPromise[1]) global.lx.apiInitPromise[2](true)
  }

  // 超时保护：脚本若迟迟不回调，视为失败
  const timeout = new Promise<boolean>(resolve => {
    setTimeout(() => resolve(false), timeoutMs)
  })
  return Promise.race([global.lx.apiInitPromise[0], timeout])
}

// 内联音质选择（与 utils.ts 的 getPlayQuality 逻辑一致，避免循环依赖）
const TRY_QUALITYS_LIST = ['flac24bit', 'flac', '320k'] as const
const resolveQuality = (highQuality: LX.Quality, musicInfo: LX.Music.MusicInfoOnline): LX.Quality => {
  let type: LX.Quality = '128k'
  if ((TRY_QUALITYS_LIST as readonly string[]).includes(highQuality)) {
    const list = global.lx.qualityList[musicInfo.source]
    const t = TRY_QUALITYS_LIST
      .slice(TRY_QUALITYS_LIST.indexOf(highQuality as typeof TRY_QUALITYS_LIST[number]))
      .find(q => musicInfo.meta._qualitys[q] && list?.includes(q))
    if (t) type = t
  }
  return type
}

// husk 定制：竞速取链——按备用源顺序尝试，每个源整体超时 perSourceTimeout，
// 任一成功立即返回（供缓冲优选加速使用）。与主取链共享静默切换与串行锁，避免脚本切换互相干扰。
export const raceGetUrlFromBackupSources = async({ musicInfo, quality, isRefresh, perSourceTimeout = 20000, isAborted }: {
  musicInfo: LX.Music.MusicInfoOnline
  quality?: LX.Quality
  isRefresh: boolean
  perSourceTimeout?: number
  isAborted?: () => boolean
}): Promise<BackupUrlResult | null> => {
  const backupList = settingState.setting['common.backupApiSourceList']
  if (!Array.isArray(backupList) || !backupList.length) return null

  const originalApiSource = settingState.setting['common.apiSource']
  // 排除主进程正在使用的音源脚本，避免重复尝试同一音源
  const candidates = backupList.filter(id => id && id !== originalApiSource).slice(0, 5)
  if (!candidates.length) return null

  return runExclusive(async() => {
    setSilentSwitch(true)
    try {
      const targetQuality = quality ?? resolveQuality(settingState.setting['player.playQuality'], musicInfo)

      for (const apiId of candidates) {
        // 任一方已播放/已切歌则放弃竞速，避免多余请求干扰
        if (isAborted?.()) return null
        // 单个源整体20秒预算：初始化 + 取链
        const attempt = (async(): Promise<BackupUrlResult | null> => {
          const inited = await switchToApi(apiId, perSourceTimeout)
          if (!inited) return null
          setGettingUrlStatus('player__getting_url_status_boost')
          if (global.lx.qualityList[musicInfo.source] == null) return null

          let reqPromise
          try {
            reqPromise = apis(musicInfo.source).getMusicUrl(toOldMusicInfo(musicInfo), targetQuality).promise
          } catch (err) {
            console.log('boost api getMusicUrl throw:', apiId, err)
            return null
          }
          const { url, type } = await reqPromise
          return url ? { url, quality: type, musicInfo, isFromCache: false } : null
        })()

        try {
          const result = await Promise.race([
            attempt,
            new Promise<null>(resolve => setTimeout(() => resolve(null), perSourceTimeout)),
          ])
          if (result) return result
        } catch (err: any) {
          console.log('boost api failed:', apiId, err?.message)
          if (err?.message == requestMsg.tooManyRequests) break
        }
      }
      return null
    } finally {
      // 无论成功失败，恢复用户原本选择的音源脚本
      await switchToApi(originalApiSource)
      setSilentSwitch(false)
    }
  })
}

export interface BackupUrlResult {
  url: string
  musicInfo: LX.Music.MusicInfoOnline
  quality: LX.Quality
  isFromCache: boolean
}

/**
 * 尝试用备用音源脚本列表按顺序获取歌曲链接。
 * 全部失败返回 null。调用方需据此决定是否走原有换平台逻辑。
 */
export const tryGetUrlFromBackupSources = async({ musicInfo, quality, isRefresh, silentStatus }: {
  musicInfo: LX.Music.MusicInfoOnline
  quality?: LX.Quality
  isRefresh: boolean
  // husk 定制：下载等非播放场景取链时不写入播放器状态，避免"歌曲链接获取中"被串改成下载信息
  silentStatus?: boolean
}): Promise<BackupUrlResult | null> => {
  const backupList = settingState.setting['common.backupApiSourceList']
  if (!Array.isArray(backupList) || !backupList.length) return null

  const originalApiSource = settingState.setting['common.apiSource']
  const candidates = backupList.filter(id => id && id !== originalApiSource).slice(0, 5)
  if (!candidates.length) return null

  return runExclusive(async() => {
    // 进入静默模式：抑制 UI 状态广播与在途请求中断
    setSilentSwitch(true)
    try {
      const targetQuality = quality ?? resolveQuality(settingState.setting['player.playQuality'], musicInfo)

      for (const apiId of candidates) {
        const inited = await switchToApi(apiId)
        if (!inited) continue
        if (!silentStatus) setGettingUrlStatus('player__getting_url_status_backup')

        // 该脚本不支持此平台则跳过
        if (global.lx.qualityList[musicInfo.source] == null) continue

        let reqPromise
        try {
          reqPromise = apis(musicInfo.source).getMusicUrl(toOldMusicInfo(musicInfo), targetQuality).promise
        } catch (err) {
          console.log('backup api getMusicUrl throw:', apiId, err)
          continue
        }

        try {
          const { url, type } = await reqPromise
          // husk 定制：空 url 也视为失败，继续尝试下一个备用源
          if (url) return { url, quality: type, musicInfo, isFromCache: false }
        } catch (err: any) {
          console.log('backup api failed:', apiId, err?.message)
          if (err?.message == requestMsg.tooManyRequests) break
        }
      }
      return null
    } finally {
      // 无论成功失败，恢复用户原本选择的音源脚本
      await switchToApi(originalApiSource)
      setSilentSwitch(false)
    }
  })
}
