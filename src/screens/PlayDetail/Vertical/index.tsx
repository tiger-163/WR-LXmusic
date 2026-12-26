import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { View, AppState, ScrollView, useWindowDimensions } from 'react-native'

import Player from './Player'
import Pic from './Pic'
import Lyric from './Lyric'
import MoreActions from './Player/components/MoreActions'
import SettingPopup, { type SettingPopupType } from '../components/SettingPopup'
import { WearPageHeader, WearSwipeBack, WearIconButton } from '@/components/wear'
import { screenkeepAwake, screenUnkeepAwake } from '@/utils/nativeModules/utils'
import commonState, { type InitState as CommonState } from '@/store/common/state'
import { pop } from '@/navigation'
import { useI18n } from '@/lang'
import { useWearBackHandler } from '@/utils/wearBack'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'

type SubPage = 'player' | 'lyric' | 'pic' | 'more'

export default memo(({ componentId }: { componentId: string }) => {
  const t = useI18n()
  const { width: screenW } = useWindowDimensions()
  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)
  const [subPage, setSubPage] = useState<SubPage>('player')
  const [lyricInited, setLyricInited] = useState(false)
  const showLyricRef = useRef(false)
  const settingRef = useRef<SettingPopupType>(null)

  const switchPage = useCallback((next: SubPage) => {
    setSubPage(next)
    showLyricRef.current = next == 'lyric'
    if (next == 'lyric') {
      setLyricInited(true)
      screenkeepAwake()
    } else {
      screenUnkeepAwake()
    }
  }, [])

  const closeScreen = useCallback(() => {
    screenUnkeepAwake()
    void pop(commonState.componentIds.playDetail || componentId)
  }, [componentId])

  const handleBack = useCallback(() => {
    if (subPage != 'player') {
      switchPage('player')
      return true
    }
    closeScreen()
    return true
  }, [subPage, switchPage, closeScreen])

  useWearBackHandler(handleBack, [handleBack])

  useEffect(() => {
    const appstateListener = AppState.addEventListener('change', (state) => {
      switch (state) {
        case 'active':
          if (showLyricRef.current && !commonState.componentIds.comment) screenkeepAwake()
          break
        case 'background':
          screenUnkeepAwake()
          break
      }
    })

    const handleComponentIdsChange = (ids: CommonState['componentIds']) => {
      if (ids.comment || !showLyricRef.current) screenUnkeepAwake()
      else if (AppState.currentState == 'active') screenkeepAwake()
    }

    global.state_event.on('componentIdsUpdated', handleComponentIdsChange)

    return () => {
      global.state_event.off('componentIdsUpdated', handleComponentIdsChange)
      appstateListener.remove()
      screenUnkeepAwake()
    }
  }, [])

  const subTitle = useMemo(() => {
    switch (subPage) {
      case 'lyric': return t('player_lyric')
      case 'pic': return t('player_cover')
      case 'more': return t('wear_more')
      default: return undefined
    }
  }, [subPage, t])

  return (
    <View style={{ flex: 1, backgroundColor: WEAR_COLORS.background }}>
      <WearSwipeBack onBack={handleBack} style={{ flex: 1, backgroundColor: WEAR_COLORS.background }}>
        <WearPageHeader
          onBack={handleBack}
          title={subTitle}
          right={subPage == 'player'
            ? <WearIconButton icon="slider" size={36} iconSize={20} variant="standard" onPress={() => settingRef.current?.show()} />
            : undefined}
        />

        {/* 主控页 */}
        {subPage == 'player'
          ? (
              <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: padH, paddingTop: 4, paddingBottom: 14 }}
                showsVerticalScrollIndicator={false}
              >
                <Player
                  onOpenLyric={() => switchPage('lyric')}
                  onOpenPic={() => switchPage('pic')}
                  onOpenMore={() => switchPage('more')}
                />
              </ScrollView>
            )
          : null}

        {/* 歌词独立整页（初始化后保活） */}
        {lyricInited
          ? (
              <View style={{ flex: 1, display: subPage == 'lyric' ? 'flex' : 'none', paddingHorizontal: 14 }}>
                <Lyric />
              </View>
            )
          : null}

        {/* 封面独立页 */}
        {subPage == 'pic'
          ? (
              <View style={{ flex: 1 }}>
                <Pic componentId={componentId} />
              </View>
            )
          : null}

        {/* 溢出功能页 */}
        {subPage == 'more' ? <MoreActions /> : null}
      </WearSwipeBack>
      <SettingPopup ref={settingRef} direction="vertical" />
    </View>
  )
})
