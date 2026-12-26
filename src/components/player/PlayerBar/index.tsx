import { memo } from 'react'
import { TouchableOpacity, View, useWindowDimensions } from 'react-native'
import { useKeyboard } from '@/utils/hooks'
import Image from '@/components/common/Image'
import { Icon } from '@/components/common/Icon'
import WearText from '@/components/wear/WearText'
import { usePlayerMusicInfo, useIsPlay } from '@/store/player/hook'
import { playNext, togglePlay } from '@/core/player/player'
import { navigations } from '@/navigation'
import commonState from '@/store/common/state'
import { useSettingValue } from '@/store/setting/hook'
import { WEAR_COLORS, WEAR_SHAPE, WEAR_SIZE } from '@/config/wearM3'

/** 官方 Wear Now Playing Chip：SurfaceContainer 底、26dp 圆角、小封面 + 歌名 + 播放控制 */
export default memo(({ isHome = false }: { isHome?: boolean }) => {
  const { keyboardShown } = useKeyboard()
  const { width: screenW } = useWindowDimensions()
  const autoHidePlayBar = useSettingValue('common.autoHidePlayBar')
  const musicInfo = usePlayerMusicInfo()
  const isPlay = useIsPlay()
  void isHome

  if (autoHidePlayBar && keyboardShown) return null
  if (!musicInfo.id) return null

  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)
  const handleOpen = () => {
    const homeId = commonState.componentIds.home
    if (homeId) navigations.pushPlayDetailScreen(homeId)
  }

  return (
    <View style={{ paddingHorizontal: padH, paddingBottom: 8, backgroundColor: WEAR_COLORS.background }}>
      <View style={{
        height: 52,
        borderRadius: WEAR_SHAPE.large,
        backgroundColor: WEAR_COLORS.surfaceContainer,
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 7,
        paddingRight: 2,
      }}>
        <TouchableOpacity activeOpacity={0.75} onPress={handleOpen} style={{ flexDirection: 'row', alignItems: 'center', flex: 1, flexShrink: 1, minWidth: 0, height: '100%' }}>
          <View style={{ width: 38, height: 38, borderRadius: 19, overflow: 'hidden', backgroundColor: WEAR_COLORS.surfaceContainerHigh, flexShrink: 0 }}>
            <Image url={musicInfo.pic} style={{ width: 38, height: 38, borderRadius: 19 }} />
          </View>
          <WearText variant="labelMedium" color={WEAR_COLORS.onSurface} numberOfLines={1} style={{ marginLeft: 8, marginRight: 4, flexShrink: 1 }}>
            {musicInfo.name || ''}
          </WearText>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.75}
          onPress={() => { void togglePlay() }}
          style={{ width: 44, height: 48, alignItems: 'center', justifyContent: 'center' }}
        >
          <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: WEAR_COLORS.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={isPlay ? 'pause' : 'play'} rawSize={20} color={WEAR_COLORS.onPrimary} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.75}
          onPress={() => { void playNext() }}
          style={{ width: 40, height: 48, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="nextMusic" rawSize={22} color={WEAR_COLORS.onSurface} />
        </TouchableOpacity>
      </View>
    </View>
  )
})
