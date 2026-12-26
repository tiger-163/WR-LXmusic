import { useRef } from 'react'
import { ScrollView, View, useWindowDimensions } from 'react-native'
import MusicAddModal, { type MusicAddModalType } from '@/components/MusicAddModal'
import MusicExportQualityPopup, { type MusicExportQualityPopupType } from '@/screens/PlayDetail/components/MusicExportQualityPopup'
import DesktopLyricEnable, { type DesktopLyricEnableType } from '@/components/DesktopLyricEnable'
import TimeoutExitEditModal, { type TimeoutExitEditModalType, useTimeInfo } from '@/components/TimeoutExitEditModal'
import SettingPopup, { type SettingPopupType } from '@/screens/PlayDetail/components/SettingPopup'
import WearButton from '@/components/wear/WearButton'
import WearListHeader from '@/components/wear/WearListHeader'
import { exportCurrentMusic } from '@/core/download'
import { useSettingValue } from '@/store/setting/hook'
import playerState from '@/store/player/state'
import { navigations } from '@/navigation'
import commonState from '@/store/common/state'
import { useI18n } from '@/lang'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'

/** 官方 Wear 溢出菜单：全屏垂直 Button 列表（5.2% 左右边距、26dp 圆角、52dp 行高） */
export default () => {
  const t = useI18n()
  const { width: screenW } = useWindowDimensions()
  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)

  const enableDownload = useSettingValue('common.enableMusicExport')
  const enabledLyric = useSettingValue('desktopLyric.enable')

  const musicAddModalRef = useRef<MusicAddModalType>(null)
  const exportPopupRef = useRef<MusicExportQualityPopupType>(null)
  const desktopLyricEnableRef = useRef<DesktopLyricEnableType>(null)
  const timeoutModalRef = useRef<TimeoutExitEditModalType>(null)
  const settingPopupRef = useRef<SettingPopupType>(null)
  const timeInfo = useTimeInfo()

  const handleShowMusicAdd = () => {
    const musicInfo = playerState.playMusicInfo.musicInfo
    if (!musicInfo) return
    musicAddModalRef.current?.show({
      musicInfo: 'progress' in musicInfo ? musicInfo.metadata.musicInfo : musicInfo,
      isMove: false,
      listId: playerState.playMusicInfo.listId!,
    })
  }

  return (
    <View style={{ flex: 1, backgroundColor: WEAR_COLORS.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: padH, paddingTop: 2, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <WearListHeader title={t('wear_more')} marginLeft={8} />
        <View style={{ height: 6 }} />
        <WearButton
          icon="add-music"
          label={t('wear_add_to_playlist')}
          onPress={handleShowMusicAdd}
          style={{ marginVertical: 2 }}
        />
        {enableDownload
          ? (
              <WearButton
                icon="download-2"
                label={t('download_song')}
                onPress={() => exportPopupRef.current?.show()}
                style={{ marginVertical: 2 }}
              />
            )
          : null}
        <WearButton
          icon="comment"
          label={t('wear_comments')}
          onPress={() => {
            const playDetailId = commonState.componentIds.playDetail
            if (playDetailId) navigations.pushCommentScreen(playDetailId)
          }}
          style={{ marginVertical: 2 }}
        />
        <WearButton
          icon={enabledLyric ? 'lyric-on' : 'lyric-off'}
          label={t('setting_lyric_desktop')}
          variant={enabledLyric ? 'tonal' : 'default'}
          onPress={() => desktopLyricEnableRef.current?.setEnabled(!enabledLyric)}
          style={{ marginVertical: 2 }}
        />
        <WearButton
          icon="music_time"
          label={t('wear_timeout')}
          secondaryLabel={timeInfo.active ? timeInfo.cancelText : undefined}
          variant={timeInfo.active ? 'tonal' : 'default'}
          onPress={() => timeoutModalRef.current?.show()}
          style={{ marginVertical: 2 }}
        />
        <WearButton
          icon="slider"
          label={t('wear_volume_settings')}
          onPress={() => settingPopupRef.current?.show()}
          style={{ marginVertical: 2 }}
        />
      </ScrollView>

      <MusicAddModal ref={musicAddModalRef} />
      {enableDownload
        ? <MusicExportQualityPopup ref={exportPopupRef} onSelect={quality => { void exportCurrentMusic(quality) }} />
        : null}
      <DesktopLyricEnable ref={desktopLyricEnableRef} />
      <TimeoutExitEditModal ref={timeoutModalRef} timeInfo={timeInfo} />
      <SettingPopup ref={settingPopupRef} direction="vertical" />
    </View>
  )
}
