// husk 定制：把当前播放的歌曲导出到公共 Download/WR:LXmusic 目录
import RNFS from 'react-native-fs'
import { NativeModules } from 'react-native'
import TrackPlayer from 'react-native-track-player'
import playerState from '@/store/player/state'
import { getMusicUrl } from '@/core/music'
import { downloadFile } from '@/utils/fs'
import { requestStoragePermission, toast } from '@/utils/tools'

const DIR_NAME = 'WR:LXmusic'

// husk 定制：长提示居中显示，避免在小屏手表上一闪而过看不到
const showTip = (message: string) => toast(message, 'long', 'center')

const getExportDir = () => `${RNFS.ExternalStorageDirectoryPath}/Download/${DIR_NAME}`

const sanitizeFileName = (name: string) => name.replace(/[\\/:*?"<>|]/g, '_').trim() || 'music'

const getExt = (url: string, fallback: string) => {
  const match = url.split(/[?#]/)[0].match(/\.([a-zA-Z0-9]{1,5})$/)
  return match ? match[1].toLowerCase() : fallback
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

export const exportCurrentMusic = async(quality?: LX.Quality) => {
  const t = global.i18n.t
  // husk 定制：按下后立刻给反馈，确认点击事件已触发
  const currentRaw = playerState.playMusicInfo.musicInfo
  const currentName = currentRaw ? ('progress' in currentRaw ? currentRaw.metadata.musicInfo.name : currentRaw.name) : ''
  showTip(t('music_export_start', { name: currentName }))

  try {
    const raw = playerState.playMusicInfo.musicInfo
    if (!raw) {
      showTip(t('music_export_no_music'))
      return
    }

    // 权限请求也放在 try 内，避免某些系统上 requestMultiple 抛错后静默失败
    let granted: boolean | null = false
    try {
      granted = await requestStoragePermission()
    } catch (err) {
      console.warn('music export permission error:', err)
    }

    const musicInfo = 'progress' in raw ? raw.metadata.musicInfo : raw
    const baseName = sanitizeFileName(`${musicInfo.name} - ${musicInfo.singer}`)

    // husk 定制：部分系统权限检查会误报未授权但目录实际可写，先尝试创建再决定
    try {
      await ensureDir()
    } catch (dirErr) {
      if (!granted) {
        showTip(t('music_export_no_permission'))
        return
      }
      throw dirErr
    }
    let targetPath: string

    if (musicInfo.source === 'local') {
      const localInfo = musicInfo as LX.Music.MusicInfoLocal
      const sourcePath = localInfo.meta.filePath
      if (!sourcePath || !await RNFS.exists(sourcePath)) throw new Error('source file not found')
      const ext = sanitizeFileName(localInfo.meta.ext || getExt(sourcePath, 'mp3'))
      targetPath = await getTargetPath(baseName, ext)
      await RNFS.copyFile(sourcePath, targetPath)
    } else {
      // husk 定制：取链最多等 15 秒，避免脚本异常时一直挂起；silentStatus 避免下载信息串到播放器状态
      const url = await withTimeout(getMusicUrl({ musicInfo, quality, isRefresh: false, silentStatus: true }), 15000, 'get url timeout')
      if (!url) throw new Error('empty url')
      targetPath = await getTargetPath(baseName, getExt(url, 'mp3'))

      // husk 定制：播放器已缓存该音频时，直接把缓存片段拼成文件，避免重复联网下载
      let exportedFromCache = false
      try {
        const isCached = await TrackPlayer.isCached(url)
        if (isCached) {
          const nativeTrackPlayer = (NativeModules as any).TrackPlayerModule
          await nativeTrackPlayer.exportCachedAudio(url, targetPath)
          exportedFromCache = true
        }
      } catch (cacheErr) {
        console.warn('export from player cache failed, fallback to download:', cacheErr)
        if (await RNFS.exists(targetPath)) await RNFS.unlink(targetPath)
      }

      if (!exportedFromCache) {
        const result = await withTimeout(downloadFile(url, targetPath).promise, 60000, 'download timeout')
        if (result.statusCode < 200 || result.statusCode >= 300) throw new Error(`HTTP ${result.statusCode}`)
      }
    }

    showTip(t('music_export_success', { file: targetPath.substring(targetPath.lastIndexOf('/') + 1) }))
  } catch (err: any) {
    console.warn('music export failed:', err)
    showTip(t('music_export_failed', { msg: err?.message ?? 'unknown error' }))
  }
}
