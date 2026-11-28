import playerActions from '@/store/player/action'
import playerState from '@/store/player/state'
import settingState from '@/store/setting/state'
import { state as userApiState } from '@/store/userApi'


export const setIsPlay = (val: boolean) => {
  if (playerState.isPlay == val) return
  playerActions.setIsPlay(val)
}


export const setStatusText = (val: string) => {
  if (playerState.statusText == val) return
  playerActions.setStatusText(val)
}

// husk 定制：获取当前音源脚本的显示名（内置 + 自定义脚本）
export const getApiSourceName = (apiId?: string) => {
  const id = apiId ?? settingState.setting['common.apiSource']
  if (!id) return ''
  const api = userApiState.list.find(a => a.id === id)
  return api?.name || id
}

// husk 定制：设置“歌曲链接获取中”两行状态（第二行显示当前音源与获取状态）
export const setGettingUrlStatus = (statusKey?: string) => {
  if (!statusKey) {
    setStatusText(global.i18n.t('player__getting_url'))
    return
  }
  const line1 = global.i18n.t('player__getting_url')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const status = global.i18n.t(statusKey as any)
  const source = getApiSourceName()
  const line2 = source ? global.i18n.t('player__getting_url_source', { source, status }) : ''
  setStatusText(line2 ? `${line1}\n${line2}` : line1)
}
