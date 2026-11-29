import { initSetting, showPactModal, updateSetting } from '@/core/common'
import { LEGACY_BUILTIN_IDS } from '@/utils/data'
import { UI_FORCE_SCALE } from '@/config/uiScale'
import registerPlaybackService from '@/plugins/player/service'
import initTheme from './theme'
import initI18n from './i18n'
import initUserApi from './userApi'
import initPlayer from './player'
import dataInit from './dataInit'
import initSync from './sync'
import initCommonState from './common'
import { initDeeplink } from './deeplink'
import { setApiSource } from '@/core/apiSource'
import commonActions from '@/store/common/action'
import settingState from '@/store/setting/state'
import { checkUpdate } from '@/core/version'
import { bootLog } from '@/utils/bootLog'
import { cheatTip } from '@/utils/tools'
import { initDownloadList } from '@/store/download/action'

let isFirstPush = true
const handlePushedHomeScreen = async() => {
  await cheatTip()
  if (settingState.setting['common.isAgreePact']) {
    if (isFirstPush) {
      isFirstPush = false
      // husk 修改版：仅当用户开启自动检测更新开关时，才在启动时检测官方仓库更新
      if (settingState.setting['common.isAutoCheckUpdate']) void checkUpdate()
      void initDeeplink()
    }
  } else {
    if (isFirstPush) isFirstPush = false
    showPactModal()
  }
}

let isInited = false
export default async() => {
  if (isInited) return handlePushedHomeScreen
  bootLog('Initing...')
  // 手表定制：store 保存用户原始倍率；界面实际缩放 = 原始倍率 × UI_FORCE_SCALE
  commonActions.setFontSize(global.lx.fontSize / UI_FORCE_SCALE)
  bootLog('Font size changed.')
  const setting = await initSetting()
  bootLog('Setting inited.')
  // console.log(setting)

  await initTheme(setting)
  bootLog('Theme inited.')
  await initI18n(setting)
  bootLog('I18n inited.')

  await initUserApi(setting)
  bootLog('User Api inited.')

  // husk 定制：旧内置音源后端已失效，升级后把选中的源迁移到新版内置源，否则会一直初始化失败
  if (LEGACY_BUILTIN_IDS.includes(setting['common.apiSource'])) {
    const newId = 'user_api_builtin_208'
    setting['common.apiSource'] = newId
    updateSetting({ 'common.apiSource': newId })
    bootLog(`Migrated api source to ${newId}.`)
  }

  setApiSource(setting['common.apiSource'])
  bootLog('Api inited.')

  registerPlaybackService()
  bootLog('Playback Service Registered.')
  await initPlayer(setting)
  bootLog('Player inited.')
  await dataInit(setting)
  bootLog('Data inited.')
  await initDownloadList()
  bootLog('Download list inited.')
  await initCommonState(setting)
  bootLog('Common State inited.')

  void initSync(setting)
  bootLog('Sync inited.')

  // syncSetting()

  isInited ||= true

  return handlePushedHomeScreen
}
