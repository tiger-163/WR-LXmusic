import { useMemo } from 'react'
import { TouchableOpacity, View, useWindowDimensions } from 'react-native'
import { Icon } from '@/components/common/Icon'
import { playNext, playPrev, togglePlay } from '@/core/player/player'
import { useIsPlay } from '@/store/player/hook'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { toast } from '@/utils/tools'
import { useI18n } from '@/lang'
import { MUSIC_TOGGLE_MODE, MUSIC_TOGGLE_MODE_LIST } from '@/config/constant'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'

const CircleBtn = ({ icon, iconSize, size, variant = 'surface', onPress }: {
  icon: string
  iconSize: number
  size: number
  variant?: 'surface' | 'primary'
  onPress: () => void
}) => {
  const hitSlop = Math.max(0, Math.floor((48 - size) / 2))
  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.75}
      onPress={onPress}
      hitSlop={hitSlop}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: variant == 'primary' ? WEAR_COLORS.primary : WEAR_COLORS.surfaceContainer,
        alignItems: 'center',
        justifyContent: 'center',
        flexGrow: 0,
        flexShrink: 0,
      }}
    >
      <Icon
        name={icon as never}
        rawSize={iconSize}
        color={variant == 'primary' ? WEAR_COLORS.onPrimary : WEAR_COLORS.onSurface}
      />
    </TouchableOpacity>
  )
}

/** 官方 Wear Media 媒体控制 5 圆按钮行：播放模式 + 上一首 + 大播放/暂停 + 下一首 + 溢出菜单 */
export default ({ onMore }: { onMore: () => void }) => {
  const { width: screenW } = useWindowDimensions()
  const isPlay = useIsPlay()
  const togglePlayMethod = useSettingValue('player.togglePlayMethod')
  const t = useI18n()

  const toggleNextPlayMode = () => {
    let index = MUSIC_TOGGLE_MODE_LIST.indexOf(togglePlayMethod)
    if (++index >= MUSIC_TOGGLE_MODE_LIST.length) index = 0
    const mode = MUSIC_TOGGLE_MODE_LIST[index]
    updateSetting({ 'player.togglePlayMethod': mode })
    let modeName: 'play_list_loop' | 'play_list_random' | 'play_list_order' | 'play_single_loop' | 'play_single'
    switch (mode) {
      case MUSIC_TOGGLE_MODE.listLoop:
        modeName = 'play_list_loop'
        break
      case MUSIC_TOGGLE_MODE.random:
        modeName = 'play_list_random'
        break
      case MUSIC_TOGGLE_MODE.list:
        modeName = 'play_list_order'
        break
      case MUSIC_TOGGLE_MODE.singleLoop:
        modeName = 'play_single_loop'
        break
      default:
        modeName = 'play_single'
        break
    }
    toast(t(modeName))
  }

  const playModeIcon = useMemo(() => {
    switch (togglePlayMethod) {
      case MUSIC_TOGGLE_MODE.listLoop: return 'list-loop'
      case MUSIC_TOGGLE_MODE.random: return 'list-random'
      case MUSIC_TOGGLE_MODE.list: return 'list-order'
      case MUSIC_TOGGLE_MODE.singleLoop: return 'single-loop'
      default: return 'single'
    }
  }, [togglePlayMethod])

  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)
  const availW = screenW - padH * 2
  let playSize: number = screenW > WEAR_SIZE.largeScreenBreakpoint ? WEAR_SIZE.playButtonLarge : WEAR_SIZE.playButtonSmall
  let sideSize: number = WEAR_SIZE.mediaSideButton
  if (sideSize * 4 + playSize + 16 > availW) {
    sideSize = Math.max(32, Math.floor((availW - playSize - 12) / 4))
  }
  if (sideSize * 4 + playSize + 12 > availW) {
    playSize = Math.max(48, availW - sideSize * 4 - 12)
  }
  const sideIcon = Math.max(18, Math.round(sideSize * 0.52))

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
      <CircleBtn icon={playModeIcon} iconSize={sideIcon} size={sideSize} onPress={toggleNextPlayMode} />
      <CircleBtn icon="prevMusic" iconSize={sideIcon} size={sideSize} onPress={() => { void playPrev() }} />
      <CircleBtn icon={isPlay ? 'pause' : 'play'} iconSize={Math.round(playSize * 0.46)} size={playSize} variant="primary" onPress={() => { void togglePlay() }} />
      <CircleBtn icon="nextMusic" iconSize={sideIcon} size={sideSize} onPress={() => { void playNext() }} />
      <CircleBtn icon="dots-vertical" iconSize={sideIcon} size={sideSize} onPress={onMore} />
    </View>
  )
}
