// husk 定制：音源时长异常检测
// 当实际播放的音频时长与搜索结果中的时长相差过大，或音频过短时，
// 判定当前音源损坏，弹窗询问是否禁用该音源并重新换源搜索。
import settingState from '@/store/setting/state'
import playerState from '@/store/player/state'
import { state as userApiState } from '@/store/userApi'
import { getDuration } from '@/plugins/player'
import { setMusicUrl } from '@/core/player/player'
import { setApiSource } from '@/core/apiSource'
import { updateSetting } from '@/core/common'
import { renameUserApi } from '@/core/userApi'
import { confirmDialog, tipDialog } from '@/utils/tools'

const MISMATCH_THRESHOLD = 5   // 时长差异超过 5 秒判定损坏
const SHORT_THRESHOLD = 20     // 时长低于 20 秒判定损坏

// 同一首歌 + 同一音源脚本只检测并弹窗一次，避免反复打断用户；
// 换源后音源标识变化，可继续检测新音源是否也损坏。
const checked = new Set<string>()

// 将 "03:55" / "3:55" 格式的时长字符串转为秒；解析失败返回 null
const parseInterval = (interval: string | null | undefined): number | null => {
  if (!interval) return null
  const parts = interval.split(':').map(p => Number(p.trim()))
  if (parts.length < 2 || parts.some(p => Number.isNaN(p))) return null
  let seconds = 0
  for (const part of parts) seconds = seconds * 60 + part
  return seconds > 0 ? seconds : null
}

const formatSeconds = (seconds: number): string => {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

// 判定损坏类型：'mismatch' | 'short' | null
const detectBrokenType = (actual: number, expect: number | null): 'mismatch' | 'short' | null => {
  if (!Number.isFinite(actual) || actual <= 0) return null
  const checkShort = settingState.setting['common.checkShortAudio']
  const checkMismatch = settingState.setting['common.checkAudioDurationMismatch']

  // 规则 2：音频时长低于 20 秒
  if (checkShort && actual < SHORT_THRESHOLD) return 'short'
  // 规则 1：与搜索时长相差超过 5 秒
  if (checkMismatch && expect != null && Math.abs(actual - expect) > MISMATCH_THRESHOLD) return 'mismatch'
  return null
}

// 禁用损坏音源：清空自定义源、从备用列表移除、重命名加 [已失效]、提示去设置
const disableBrokenSource = async(apiId: string, sourceName: string) => {
  // 1. 若当前自定义源就是损坏源，留空并改回内置默认源
  const currentApi = settingState.setting['common.apiSource']
  let clearedCustomSource = false
  if (currentApi === apiId) {
    clearedCustomSource = true
    // setApiSource('') 会走内置默认音源分支
    setApiSource('')
  }

  // 2. 备用音源列表取消勾选损坏的音源
  const backupList = settingState.setting['common.backupApiSourceList']
  if (Array.isArray(backupList) && backupList.includes(apiId)) {
    updateSetting({ 'common.backupApiSourceList': backupList.filter(id => id !== apiId) })
  }

  // 3. 重命名音源，前面加 [已失效]（避免重复添加前缀）
  const newName = sourceName.startsWith('[已失效]') ? sourceName : `[已失效]${sourceName}`
  await renameUserApi(apiId, newName)

  // 4. 提醒用户去设置
  if (clearedCustomSource) {
    void tipDialog({
      message: global.i18n.t('source_broken_disabled_tip', { name: newName }),
      btnText: global.i18n.t('ok'),
    })
  }
}

// 主入口：音频开始播放后调用
export const checkAudioDurationBroken = async() => {
  const playMusicInfo = playerState.playMusicInfo.musicInfo
  if (!playMusicInfo) return
  // 仅处理在线歌曲，本地/下载文件无音源可禁用
  if ('progress' in playMusicInfo) return
  const musicInfo = playMusicInfo as LX.Music.MusicInfoOnline
  const apiId = settingState.setting['common.apiSource']
  const checkKey = `${musicInfo.id}|${apiId}`
  if (!musicInfo.id || checked.has(checkKey)) return

  const expect = parseInterval(musicInfo.interval)
  const actual = await getDuration()
  const brokenType = detectBrokenType(actual, expect)
  if (!brokenType) return

  // 标记已处理，避免同一首歌 + 同一音源反复弹窗
  checked.add(checkKey)

  const actualText = formatSeconds(actual)
  const expectText = expect != null ? formatSeconds(expect) : '-'
  const messageKey = brokenType === 'short' ? 'source_broken_msg_short' : 'source_broken_msg_mismatch'
  const message = global.i18n.t(messageKey, { actual: actualText, expect: expectText })

  const disable = await confirmDialog({
    title: global.i18n.t('source_broken_title'),
    message,
    confirmButtonText: global.i18n.t('source_broken_disable'),
    cancelButtonText: global.i18n.t('source_broken_keep'),
    bgClose: false,
  })

  if (disable) {
    // 自定义源（user_api）才能禁用/重命名；原生平台仅换源
    if (/^user_api/.test(apiId)) {
      // 从音源列表取名称用于重命名
      const sourceInfo = userApiState.list.find(api => api.id === apiId)
      await disableBrokenSource(apiId, sourceInfo?.name ?? apiId)
    }
  }

  // 无论是否禁用，都换源重新搜索播放
  // 禁用后 apiSource 已清空/切换，重新取链会避开损坏音源
  if (playerState.playMusicInfo.musicInfo === musicInfo) {
    setMusicUrl(musicInfo, true)
  }
}
