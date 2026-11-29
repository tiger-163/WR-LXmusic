// husk 定制：下载任务引擎。仿桌面版：任务列表 + 串行队列 + 进度/状态更新。
// 复用 musicExport 的文件名清洗、缓存取链与缓存音频拼接逻辑。
import RNFS from 'react-native-fs'
import { NativeModules } from 'react-native'
import TrackPlayer from 'react-native-track-player'
import { getMusicUrl, getCachedMusicUrl } from '@/core/music'
import { downloadFile, stopDownload } from '@/utils/fs'
import { requestStoragePermission, toast } from '@/utils/tools'
import { readFileHead, verifyAudioFile } from '@/utils/nativeModules/utils'
import { addTempPlayList } from '@/core/player/tempPlayList'
import { playNext } from '@/core/player/player'
import { LIST_IDS } from '@/config/constant'
import playerState from '@/store/player/state'
import { setNavActiveId } from '@/core/common'
import { pop, popTo } from '@/navigation/utils'
import commonState from '@/store/common/state'
import {
  addDownloadTasks,
  getDownloadTask,
  updateDownloadTask,
  removeDownloadTask,
} from '@/store/download/action'

const CANCELLED = 'DOWNLOAD_TASK_CANCELLED'
const DIR_NAME = 'WR:LXmusic'

// 待跳转定位的任务 id（页面挂载时读取，避免事件先于页面监听发出）
let pendingJumpId: string | null = null
export const consumePendingJumpId = () => { const id = pendingJumpId; pendingJumpId = null; return id }
const getExportDir = () => `${RNFS.ExternalStorageDirectoryPath}/Download/${DIR_NAME}`
const sanitizeFileName = (name: string) => name.replace(/[\\/:*?"<>|#%]/g, '_').replace(/[\u0000-\u001F\u007F]/g, '').trim() || 'music'
const getExt = (url: string, fallback: string) => {
  const match = url.split(/[?#]/)[0].match(/\.([a-zA-Z0-9]{1,5})$/)
  return match ? match[1].toLowerCase() : fallback
}

// husk 定制：根据文件头 magic bytes 识别音频真实格式。
// 大量音源把 m4a/flac/ogg 的链接伪装成 .mp3，只按 URL 保存会导致
// 外部播放器按错误格式解析，报「Prepare failed: status=0x1」无法播放。
const detectAudioExtFromHead = (head: string): string | null => {
  if (!head || head.length < 4) return null
  const at = (i: number) => head.charCodeAt(i) & 0xff
  if (head.startsWith('ID3')) return 'mp3'
  if (at(0) === 0xff) {
    const b1 = at(1)
    if ((b1 & 0xe0) === 0xe0) return (b1 & 0x06) === 0 ? 'aac' : 'mp3'
  }
  if (head.length >= 8 && head.slice(4, 8) === 'ftyp') return 'm4a'
  if (head.startsWith('fLaC')) return 'flac'
  if (head.startsWith('OggS')) return 'ogg'
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WAVE') return 'wav'
  if (head.startsWith('MAC ')) return 'ape'
  if (head.startsWith('wvPK')) return 'wv'
  if (head.startsWith('#!AMR')) return 'amr'
  return null
}

// husk 定制：把原生 MediaExtractor 读到的 MIME 映射为扩展名，作为文件头识别的补充
const mimeToExt = (mime?: string): string | null => {
  if (!mime) return null
  const m = mime.toLowerCase()
  if (m.includes('mpeg')) return 'mp3'
  if (m.includes('mp4') || m.includes('m4a')) return 'm4a'
  if (m.includes('flac')) return 'flac'
  if (m.includes('ogg')) return 'ogg'
  if (m.includes('wav')) return 'wav'
  if (m.includes('aac')) return 'aac'
  if (m.includes('amr')) return 'amr'
  return null
}

const ensureDir = async() => {
  const downloadDir = `${RNFS.ExternalStorageDirectoryPath}/Download`
  if (!await RNFS.exists(downloadDir)) await RNFS.mkdir(downloadDir)
  const exportDir = getExportDir()
  if (!await RNFS.exists(exportDir)) await RNFS.mkdir(exportDir)
}
const getTargetPath = async(baseName: string, ext: string) => {
  const exportDir = getExportDir()
  let path = `${exportDir}/${baseName}.${ext}`
  let index = 1
  while (await RNFS.exists(path)) {
    path = `${exportDir}/${baseName} (${index++}).${ext}`
  }
  return path
}
const withTimeout = <T>(promise: Promise<T>, ms: number, message: string): Promise<T> => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error(message)), ms)
  promise.then(
    value => { clearTimeout(timer); resolve(value) },
    err => { clearTimeout(timer); reject(err) },
  )
})
const showTip = (message: string) => toast(message, 'long', 'center')

// 正在运行的任务 id -> RNFS jobId，用于暂停/取消
const runningJobs = new Map<string, number>()
// 串行队列
let queue: Promise<void> = Promise.resolve()
const pausedIds = new Set<string>()

// husk 定制：下载失败重试（仿桌面版）——同一链接先重试一次，
// 仍未成功则刷新链接并允许换源/换平台，累计 3 次尝试后判定失败
const MAX_DOWNLOAD_RETRY = 2

const delay = (ms: number) => new Promise<void>(resolve => { setTimeout(resolve, ms) })

// 权限/磁盘类错误重试无意义，直接失败
const isUnrecoverableError = (err: any) => /EACCES|EPERM|ENOSPC|EROFS|permission|not writable/i.test(String(err?.message ?? ''))

// husk 定制：区分下载中断、内容校验失败、落盘失败，决定是原链重试还是立即换源
type DownloadFailureStage = 'download' | 'validate'
class DownloadAttemptError extends Error {
  stage: DownloadFailureStage
  bytesWritten: number

  constructor(message: string, stage: DownloadFailureStage, bytesWritten = 0) {
    super(message)
    this.name = 'DownloadAttemptError'
    this.stage = stage
    this.bytesWritten = bytesWritten
  }
}

const removeIfExists = async(path: string | null | undefined) => {
  if (!path) return
  try {
    if (await RNFS.exists(path)) await RNFS.unlink(path)
  } catch (err) { console.warn('remove file failed:', path, err) }
}

// husk 定制：不要把原生错误原样给用户看
const getFriendlyErrorMessage = (err: any) => {
  const msg = String(err?.message ?? '')
  if (/ENOENT|No content provided|File does not exist|could not open an (input|output) stream/i.test(msg)) return global.i18n.t('download_error_file_access')
  if (/aborted|ECONNRESET|ECONNABORTED|ETIMEDOUT|timeout|Socket|SSL|HTTP \d|Failed to fetch/i.test(msg)) return global.i18n.t('download_error_network')
  return msg || global.i18n.t('download_error_unknown')
}

const formatSize = (bytes: number) => {
  if (!bytes) return '0B'
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)}MB`
  return `${(bytes / 1024).toFixed(0)}KB`
}

const buildTask = (musicInfo: LX.Music.MusicInfo | LX.Download.ListItem, quality: LX.Quality | undefined): LX.Download.ListItem => {
  const base = 'progress' in musicInfo ? musicInfo.metadata.musicInfo : musicInfo
  return {
    id: `${base.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    isComplate: false,
    status: 'waiting',
    statusText: global.i18n.t('download_status_waiting'),
    downloaded: 0,
    total: 0,
    progress: 0,
    speed: '',
    metadata: {
      musicInfo: base as LX.Music.MusicInfoOnline,
      url: null,
      quality: quality ?? '128k',
      ext: 'mp3',
      fileName: sanitizeFileName(`${base.name} - ${base.singer}`),
      filePath: '',
    },
  }
}

// husk 定制：获取下载链接（仿桌面版 getUrl / handleRefreshUrl）
// 先试该歌曲已换源的缓存信息（meta.toggleMusicInfo），失败再请求主歌曲并允许换源；
// isRefresh 为 true 时忽略本地缓存的旧链接，重新向音源请求（链接过期时使用）
// 同时回传实际取到链接的 musicInfo，便于下载层判断是否发生了换源
const requestMusicUrl = async(musicInfo: LX.Music.MusicInfoOnline, quality: LX.Quality | undefined, isRefresh: boolean, allowToggleSource = true, onToggleSource?: (info?: LX.Music.MusicInfoOnline) => void): Promise<string> => {
  return getMusicUrl({
    musicInfo,
    quality,
    isRefresh,
    allowToggleSource,
    silentStatus: true,
    onToggleSource,
  })
}

const getDownloadUrl = async(task: LX.Download.ListItem, isRefresh = false): Promise<{ url: string, musicInfo: LX.Music.MusicInfoOnline }> => {
  const musicInfo = task.metadata.musicInfo
  const downloadQuality = task.metadata.quality

  // husk 定制：需求1——播放过的歌曲下载时优先复用播放缓存的链接。
  // 缓存按「播放音质」存储，下载音质可能不同，所以走专门的播放音质口径读取；
  // isRefresh 为 true 表示上次链接已失效，此时跳过缓存重新取链。
  if (!isRefresh) {
    try {
      const cached = await getCachedMusicUrl(musicInfo)
      if (cached?.url) {
        console.log('download reuse played cached url:', cached.musicInfo.source, cached.quality)
        return { url: cached.url, musicInfo: cached.musicInfo }
      }
    } catch (err: any) {
      console.log('read played cached url failed:', err?.message)
    }
  }

  const toggleMusicInfo = musicInfo.meta.toggleMusicInfo
  if (toggleMusicInfo) {
    try {
      const url = await requestMusicUrl(toggleMusicInfo as LX.Music.MusicInfoOnline, downloadQuality, isRefresh, false)
      if (url) return { url, musicInfo: toggleMusicInfo as LX.Music.MusicInfoOnline }
    } catch (err: any) {
      console.log('download toggle music url failed:', err?.message)
    }
  }

  // husk 定制：onToggleSource 会回传换源后真正命中的歌曲信息，
  // 用于识别"已换源"，避免把原曲信息套到换源后的链接上
  let toggledInfo: LX.Music.MusicInfoOnline | null = null
  const onToggleSource = (info?: LX.Music.MusicInfoOnline) => { if (info) toggledInfo = info }

  // 先用下载音质取链
  try {
    const url = await requestMusicUrl(musicInfo, downloadQuality, isRefresh, true, onToggleSource)
    if (url) return { url, musicInfo: toggledInfo ?? musicInfo }
  } catch (err: any) {
    console.warn('download get url with download quality failed:', err?.message)
  }

  // husk 定制：需求2——下载音质取链失败时，回退到「播放同款」取链：
  // 不指定 quality，让 getMusicUrl 用 getPlayQuality(player.playQuality) 决定音质，
  // 并复用完全一致的换源流程，确保能播放的歌曲一定能下载。
  console.log('download fallback to playback url logic (play quality)')
  toggledInfo = null
  const url = await requestMusicUrl(musicInfo, undefined, isRefresh, true, onToggleSource)
  return { url, musicInfo: toggledInfo ?? musicInfo }
}

// husk 定制：取链重试——备用脚本是串行切换的，整体耗时可能远超 15 秒，
// 因此给足 90 秒；首次失败（含超时）会立即刷新链接并换源再试一次。
const GET_URL_TIMEOUT = 90000
const fetchDownloadUrl = async(task: LX.Download.ListItem, forceRefresh = false): Promise<{ url: string, musicInfo: LX.Music.MusicInfoOnline }> => {
  const id = task.id
  const timeoutMsg = global.i18n.t('download_error_get_url_timeout')
  if (!forceRefresh) {
    try {
      const res = await withTimeout(getDownloadUrl(task, false), GET_URL_TIMEOUT, timeoutMsg)
      if (res?.url) return res
    } catch (err: any) {
      console.warn('download get url failed, will refresh link:', err?.message)
    }
    updateDownloadTask(id, { statusText: global.i18n.t('download_status_refresh_url') })
  }
  return withTimeout(getDownloadUrl(task, true), GET_URL_TIMEOUT, timeoutMsg)
}

// husk 定制：下载结果校验——部分音源会以 HTTP 200 返回错误 JSON/HTML（或被运营商劫持），
// 必须确认落盘的是真正的音频，否则会得到一个能"下载成功"但无法播放的文件
const MIN_AUDIO_BYTES = 8 * 1024
const validateDownloadedFile = async(filePath: string): Promise<string | null> => {
  const stat = await RNFS.stat(filePath)
  const size = Number(stat.size) || 0
  if (size < MIN_AUDIO_BYTES) throw new Error(global.i18n.t('download_error_invalid_file'))
  // 读取文件头，排除常见的错误响应体（JSON / HTML / XML）
  // husk 定制：改用原生 FileInputStream，避免 RNFS 经 ContentResolver 打开 file:// 路径时
  // 抛出「ENOENT: No content provided」
  const head = await readFileHead(filePath, 64)
  const text = head.replace(/^\uFEFF/, '').trimStart()
  if (/^[<{\[]/.test(text) || /^(\?xml|!doctype|html)/i.test(text)) {
    throw new Error(global.i18n.t('download_error_invalid_file'))
  }
  // husk 定制：识别真实格式，返回给上层修正保存扩展名。
  // 这是「下载后外部软件打不开 / Prepare failed status=0x1」的根因修复：
  // URL 里的 .mp3 常常只是伪装，文件内容其实是 m4a/flac/ogg 等。
  let realExt = detectAudioExtFromHead(head)
  // husk 定制：静默校验音频容器（原生 MediaExtractor，只解析不解码）。
  // 校验结果只作为「辅助信号」，不再拥有一票否决权。
  // 原因：此前用 MediaPlayer.prepare() 会与正在播放的播放器争抢解码器，
  // 导致明明能播放的文件被误判损坏、到 100% 后反复换源重下。
  // 现在文件头检查（上面）已能拦截 JSON/HTML/XML 错误响应；对 MediaExtractor
  // 读不出音轨或校验超时的罕见情况，采取宽容放行——能播放的文件绝不能被校验误杀。
  try {
    const verify = await withTimeout(verifyAudioFile(filePath), 15000, global.i18n.t('download_error_verify_timeout'))
    console.log('audio verify result:', verify?.ok, verify?.duration, verify?.error, verify?.mime)
    if (!realExt && verify?.mime) realExt = mimeToExt(verify.mime)
  } catch (err: any) {
    console.warn('audio verify skipped (treat as valid):', err?.message)
  }
  return realExt
}

// husk 定制：单次下载尝试——播放器已缓存则直接拼接缓存，否则用 RNFS 下载
// 注意：filePath 必须由调用方显式传入当前有效路径，不能读 task.metadata.filePath，
// 因为 updateDownloadTask 每次都会生成新对象，task 只是创建时的快照（旧路径）
const downloadOnce = async(id: string, url: string, filePath: string): Promise<string | null> => {
  let bytesWritten = 0
  // husk 定制：下载进度每 8KB 触发一次会疯狂刷新 UI 并 AsyncStorage 落盘，
  // 在手表上会把 JS 线程占满，表现为下载期间所有按钮点不动。这里做双层节流。
  let lastProgressUpdate = 0
  let lastProgressValue = -1
  try {
    if (await TrackPlayer.isCached(url)) {
      updateDownloadTask(id, { statusText: global.i18n.t('download_status_copying') })
      const nativeTrackPlayer = (NativeModules as any).TrackPlayerModule
      await nativeTrackPlayer.exportCachedAudio(url, filePath)
      try {
        return await validateDownloadedFile(filePath)
      } catch (err: any) {
        throw new DownloadAttemptError(err?.message ?? global.i18n.t('download_error_invalid_file'), 'validate')
      }
    }
  } catch (cacheErr: any) {
    console.warn('export from cache failed, fallback download:', cacheErr?.message)
    await removeIfExists(filePath)
  }

  updateDownloadTask(id, {
    statusText: global.i18n.t('download_status_downloading'),
    progress: 0, downloaded: 0, total: 0,
  })
  const { jobId, promise } = downloadFile(url, filePath, {
    progressInterval: 250,
    progress: res => {
      bytesWritten = res.bytesWritten || 0
      const total = res.contentLength || 0
      const done = bytesWritten
      const progress = total ? Math.min(100, Math.round(done / total * 100)) : 0
      const now = Date.now()
      if (now - lastProgressUpdate < 250) return
      if (progress === lastProgressValue && now - lastProgressUpdate < 1000) return
      lastProgressUpdate = now
      lastProgressValue = progress
      updateDownloadTask(id, {
        progress, downloaded: done, total,
        statusText: `${progress}% · ${formatSize(done)}/${formatSize(total)}`,
      })
    },
  })
  runningJobs.set(id, jobId)
  try {
    const result = await withTimeout(promise, 300000, global.i18n.t('download_error_timeout'))
    if (result.statusCode < 200 || result.statusCode >= 300) throw new DownloadAttemptError(`HTTP ${result.statusCode}`, 'download', bytesWritten)
    try {
      return await validateDownloadedFile(filePath)
    } catch (err: any) {
      throw new DownloadAttemptError(err?.message ?? global.i18n.t('download_error_invalid_file'), 'validate', bytesWritten)
    }
  } catch (err: any) {
    if (err instanceof DownloadAttemptError) throw err
    throw new DownloadAttemptError(err?.message ?? 'download failed', 'download', bytesWritten)
  } finally {
    runningJobs.delete(id)
  }
}

// 执行单个任务
const runTask = async(task: LX.Download.ListItem) => {
  const id = task.id
  if (pausedIds.has(id)) return
  updateDownloadTask(id, { status: 'run', statusText: global.i18n.t('download_status_running') })
  // 本次任务实际写入的文件路径（store 更新会替换对象，不能依赖 task.metadata）
  let currentPath: string | null = null

  try {
    let granted: boolean | null = false
    try { granted = await requestStoragePermission() } catch (err) { console.warn('download permission error:', err) }

    try {
      await ensureDir()
    } catch (dirErr) {
      if (!granted) throw new Error(global.i18n.t('music_export_no_permission'))
      throw dirErr
    }

    const base = task.metadata.musicInfo as LX.Music.MusicInfo

    if (base.source === 'local') {
      const localInfo = base as LX.Music.MusicInfoLocal
      const sourcePath = localInfo.meta.filePath
      if (!sourcePath || !await RNFS.exists(sourcePath)) throw new Error(global.i18n.t('download_error_source'))
      const ext = sanitizeFileName(localInfo.meta.ext || getExt(sourcePath, 'mp3'))
      const localPath = await getTargetPath(task.metadata.fileName, ext)
      await RNFS.copyFile(sourcePath, localPath)
      updateDownloadTask(id, {
        status: 'completed', isComplate: true, progress: 100,
        statusText: global.i18n.t('download_status_completed'),
        metadata: { ...task.metadata, filePath: localPath, ext: ext as LX.Download.FileExt },
      })
      return
    }

    // husk 定制：重试时复用上次的保存路径——先清掉上一次失败留下的残缺文件，
    // 否则 getTargetPath 会另存为 "歌名 (1).m4a"，越点重试文件越多
    await removeIfExists(task.metadata.filePath)

    // 取链（内部自带超时与换源重试）
    updateDownloadTask(id, { statusText: global.i18n.t('download_status_getting_url') })
    const first = await fetchDownloadUrl(task)
    if (!first?.url) throw new Error(global.i18n.t('download_error_empty_url'))
    let url = first.url
    // husk 定制：记录实际取到链接的歌曲信息（换源后可能已不是原曲），
    // 后续刷新链接时以此为基础，避免把原曲信息套到换源后的链接上
    let currentMusicInfo = first.musicInfo
    const fallbackExt = task.metadata.quality.startsWith('flac') ? 'flac' : 'mp3'
    let ext = getExt(url, fallbackExt)
    let finalPath = await getTargetPath(task.metadata.fileName, ext)
    currentPath = finalPath
    updateDownloadTask(id, {
      progress: 0, downloaded: 0, total: 0,
      metadata: { ...task.metadata, musicInfo: currentMusicInfo, url, filePath: finalPath, ext: ext as LX.Download.FileExt },
    })

    // husk 定制：下载失败重试（仿桌面版）——同链接重试一次，再刷新链接换源重试
    let retryNum = 0
    for (;;) {
      try {
        // husk 定制：显式传当前路径。不能用 task.metadata.filePath——
        // task 是任务创建时的快照，updateDownloadTask 每次都会换新对象，
        // 读旧路径会导致：1) 清错文件；2) 写入与状态记录不一致的路径；
        // 3) 重试时 getTargetPath 另存为 "歌名 (1).xxx"，进度回到 1%
        const realExt = await downloadOnce(id, url, finalPath)
        // husk 定制：按文件真实内容修正扩展名。
        // 音源常把 m4a/flac/ogg 伪装成 .mp3，若不修正，外部播放器会按 mp3
        // 解析实际是 m4a 的文件，导致「Prepare failed: status=0x1」无法播放。
        if (realExt && realExt !== ext) {
          const renamedPath = await getTargetPath(task.metadata.fileName, realExt)
          await RNFS.moveFile(finalPath, renamedPath)
          finalPath = renamedPath
          currentPath = finalPath
          ext = realExt
          updateDownloadTask(id, {
            metadata: { ...task.metadata, musicInfo: currentMusicInfo, url, filePath: finalPath, ext: ext as LX.Download.FileExt },
          })
        }
        break
      } catch (attemptErr: any) {
        runningJobs.delete(id)
        if (attemptErr?.message === CANCELLED || pausedIds.has(id)) throw attemptErr
        if (isUnrecoverableError(attemptErr)) throw attemptErr

        retryNum++
        const errMsg = String(attemptErr?.message ?? '')
        console.warn(`download attempt ${retryNum} failed:`, errMsg, attemptErr?.stage, attemptErr?.bytesWritten)
        if (retryNum > MAX_DOWNLOAD_RETRY) throw attemptErr

        // 清掉本次残留的半成品/错误文件，避免下次写入损坏文件
        await removeIfExists(finalPath)

        // husk 定制：下载中途断流、内容校验失败或 ENOENT 时，同链重试大概率继续失败，
        // 直接进入刷新链接/换源流程；只有一开始就失败才按桌面版逻辑原链重试一次。
        const needRefreshNow = attemptErr instanceof DownloadAttemptError
          ? (attemptErr.stage !== 'download' || attemptErr.bytesWritten > 0)
          : /ENOENT|No content provided|File does not exist|HTTP [45]\d\d/i.test(errMsg)

        if (!needRefreshNow && retryNum < MAX_DOWNLOAD_RETRY) {
          // 桌面版同款：先按原链接重试一次
          updateDownloadTask(id, { statusText: global.i18n.t('download_status_retrying') })
          await delay(1000)
          if (pausedIds.has(id)) throw new Error(CANCELLED)
        } else {
          // 桌面版同款：链接失效 → 刷新链接（忽略缓存旧链接，允许换源/换平台）
          updateDownloadTask(id, { statusText: global.i18n.t(needRefreshNow ? 'download_status_switch_source' : 'download_status_refresh_url') })
          const refreshed = await fetchDownloadUrl({ ...task, metadata: { ...task.metadata, musicInfo: currentMusicInfo } }, true)
          if (!refreshed?.url) throw attemptErr
          currentMusicInfo = refreshed.musicInfo
          url = refreshed.url
          const refreshedExt = getExt(url, fallbackExt)
          if (refreshedExt !== ext) {
            // husk 定制：扩展名变化说明换了文件类型，需要迁移保存路径。
            // 先按原基名申请新路径（此时旧路径已被上面清掉，不会再产生 "歌名 (1)"）
            ext = refreshedExt
            finalPath = await getTargetPath(task.metadata.fileName, ext)
            currentPath = finalPath
          }
          updateDownloadTask(id, {
            progress: 0, downloaded: 0, total: 0,
            metadata: { ...task.metadata, musicInfo: currentMusicInfo, url, filePath: finalPath, ext: ext as LX.Download.FileExt },
          })
        }
      }
    }

    updateDownloadTask(id, {
      status: 'completed', isComplate: true, progress: 100, downloaded: 0, total: 0,
      statusText: global.i18n.t('download_status_completed'),
      metadata: { ...task.metadata, musicInfo: currentMusicInfo, url, filePath: finalPath, ext: ext as LX.Download.FileExt },
    })
  } catch (err: any) {
    runningJobs.delete(id)
    if (err?.message === CANCELLED || pausedIds.has(id)) {
      updateDownloadTask(id, { status: 'waiting', statusText: global.i18n.t('download_status_waiting') })
      return
    }
    console.warn('download task failed:', err)
    // husk 定制：失败时删掉残缺/无效文件，避免留下错误的音频文件占空间
    await removeIfExists(currentPath)
    updateDownloadTask(id, {
      status: 'error', isComplate: false,
      progress: 0, downloaded: 0, total: 0,
      statusText: global.i18n.t('download_status_failed', { msg: getFriendlyErrorMessage(err) }),
    })
  }
}

const enqueue = (task: LX.Download.ListItem) => {
  queue = queue.then(async() => {
    await runTask(task)
  }, async() => {
    await runTask(task)
  })
}

// husk 定制：下载时若身处播放详情页，需要先关闭它（它是覆盖在主页之上的独立页面），
// 否则 setNavActiveId 只切换了底层主页标签，用户看到的仍是播放详情页，感觉"没有跳转"。
const closePlayDetailIfOpen = () => {
  const playDetailId = commonState.componentIds.playDetail
  if (!playDetailId) return
  const homeId = commonState.componentIds.home
  // 直接返回主页，保证底层下载页可见（播放详情页上方可能还有其他堆叠页面）
  if (homeId) void popTo(homeId).catch(() => { void pop(playDetailId).catch(() => {}) })
  else void pop(playDetailId).catch(() => {})
}

// 添加歌曲到下载队列；下载完成后可选跳转到下载管理页
export const downloadMusic = (musicInfos: LX.Music.MusicInfo[], quality?: LX.Quality, jumpToDownload = true) => {
  console.log('[HUSK-DL] downloadMusic called, musicInfos =', musicInfos.length, ', quality =', quality, ', jump =', jumpToDownload)
  if (!musicInfos.length) return
  const tasks = musicInfos.map(info => buildTask(info, quality))
  addDownloadTasks(tasks)
  tasks.forEach(task => enqueue(task))
  if (jumpToDownload) {
    // husk 定制：先关闭播放详情页，再切到底层主页的下载标签
    closePlayDetailIfOpen()
    pendingJumpId = tasks[0].id
    setNavActiveId('nav_download')
    // husk 定制：延迟发出跳转定位事件，等下载页挂载并注册监听后再定位
    setTimeout(() => {
      global.state_event.downloadJumpRequested(tasks[0].id)
    }, 100)
    showTip(global.i18n.t('download_added_tip', { count: tasks.length }))
  }
}

// 兼容原播放页单曲下载入口
export const exportCurrentMusic = (quality?: LX.Quality) => {
  const raw = playerState.playMusicInfo.musicInfo
  const info = raw ? ('progress' in raw ? raw.metadata.musicInfo : raw) : null
  console.log('[HUSK-DL] exportCurrentMusic called, quality =', quality, ', info =', info ? JSON.stringify({ id: info.id, name: info.name, source: info.source }) : null)
  if (!info) { showTip(global.i18n.t('music_export_no_music')); return }
  downloadMusic([info], quality, true)
}

export const pauseTask = (id: string) => {
  pausedIds.add(id)
  const jobId = runningJobs.get(id)
  if (jobId != null) {
    // RNFS stopDownload 会让 promise reject；runTask 中识别取消
    stopDownload(jobId)
    runningJobs.delete(id)
  }
  updateDownloadTask(id, { status: 'pause', statusText: global.i18n.t('download_status_paused') })
}

export const resumeTask = (id: string) => {
  pausedIds.delete(id)
  const task = getDownloadTask(id)
  if (!task) return
  updateDownloadTask(id, { status: 'waiting', statusText: global.i18n.t('download_status_waiting') })
  enqueue(task)
}

export const retryTask = (id: string) => {
  pausedIds.delete(id)
  const task = getDownloadTask(id)
  if (!task) return
  updateDownloadTask(id, {
    status: 'waiting', isComplate: false, progress: 0, downloaded: 0,
    statusText: global.i18n.t('download_status_waiting'),
  })
  enqueue(task)
}

export const removeTask = (id: string) => {
  const jobId = runningJobs.get(id)
  if (jobId != null) { stopDownload(jobId); runningJobs.delete(id) }
  pausedIds.delete(id)
  removeDownloadTask(id)
}

// husk 定制：播放已下载歌曲——校验本地文件后，加入临时播放列表顶部并立即播放，
// 同步刷新正在播放的歌曲信息与播放页。
export const playDownloadedMusic = async(id: string): Promise<boolean> => {
  const task = getDownloadTask(id)
  if (!task?.isComplate) return false
  const filePath = task.metadata.filePath
  if (!filePath || !await RNFS.exists(filePath)) {
    showTip(global.i18n.t('download_error_source'))
    return false
  }
  // husk 定制：校验仅作诊断日志，不再阻止播放。
  // 下载时已做过文件头检查；MediaExtractor 读不出音轨不代表文件不能播，
  // 避免因校验误判导致「已下载歌曲点播放没反应」。
  try {
    const verify = await verifyAudioFile(filePath)
    console.log('play downloaded audio verify:', verify?.ok, verify?.duration, verify?.error)
  } catch (err: any) {
    console.warn('play downloaded audio verify skipped:', err?.message)
  }

  addTempPlayList([{ listId: LIST_IDS.PLAY_LATER, musicInfo: task, isTop: true }])
  // 无论当前是否有歌在播都立即切到这首下载歌曲，并同步刷新正在播放的信息
  void playNext()
  return true
}

// 显示已下载文件的保存路径
export const showTaskFilePath = async(id: string) => {
  const task = getDownloadTask(id)
  if (!task?.metadata.filePath) return
  if (!await RNFS.exists(task.metadata.filePath)) { showTip(global.i18n.t('download_error_source')); return }
  showTip(task.metadata.filePath)
}
