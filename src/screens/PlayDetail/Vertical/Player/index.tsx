import { View } from 'react-native'
import PlayInfo from './components/PlayInfo'
import ControlBtn from './components/ControlBtn'
import WearText from '@/components/wear/WearText'
import WearCompactButton from '@/components/wear/WearCompactButton'
import { usePlayerMusicInfo, useStatusText } from '@/store/player/hook'
import { useI18n } from '@/lang'
import { NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import { WEAR_COLORS } from '@/config/wearM3'

export interface PlayerProps {
  onOpenLyric: () => void
  onOpenPic: () => void
  onOpenMore: () => void
}

/** 官方 Wear 媒体控制主屏：标题/歌手 + 状态 + 进度条 + 5 圆按钮 + CompactButton 辅助入口（不套手机卡片） */
export default ({ onOpenLyric, onOpenPic, onOpenMore }: PlayerProps) => {
  const musicInfo = usePlayerMusicInfo()
  const statusText = useStatusText()
  const t = useI18n()

  return (
    <View style={{ width: '100%', alignItems: 'center' }} nativeID={NAV_SHEAR_NATIVE_IDS.playDetail_player}>
      <WearText variant="titleLarge" color={WEAR_COLORS.onSurface} numberOfLines={1} style={{ textAlign: 'center', width: '100%' }}>
        {musicInfo.name || ''}
      </WearText>
      {musicInfo.singer
        ? (
            <WearText variant="labelMedium" color={WEAR_COLORS.onSurfaceVariant} numberOfLines={1} style={{ textAlign: 'center', width: '100%', marginTop: 2 }}>
              {musicInfo.singer}
            </WearText>
          )
        : null}
      {statusText
        ? (
            <WearText variant="bodySmall" color={WEAR_COLORS.onSurfaceVariant} numberOfLines={1} style={{ textAlign: 'center', marginTop: 2 }}>
              {statusText}
            </WearText>
          )
        : null}

      <View style={{ height: 10 }} />
      <PlayInfo />
      <View style={{ height: 8 }} />
      <ControlBtn onMore={onOpenMore} />
      <View style={{ height: 4 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <WearCompactButton icon="lyric-on" label={t('player_lyric')} onPress={onOpenLyric} />
        <WearCompactButton icon="album" label={t('player_cover')} onPress={onOpenPic} />
      </View>
    </View>
  )
}
