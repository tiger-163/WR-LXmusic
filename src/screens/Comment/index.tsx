import { memo, useMemo, useEffect, useState, useCallback } from 'react'
import { View, useWindowDimensions } from 'react-native'
import Header from './components/Header'
import CommentHot from './CommentHot'
import CommentNew from './CommentNew'
import { toast } from '@/utils/tools'
import { useI18n } from '@/lang'
import { COMPONENT_IDS } from '@/config/constant'
import { setComponentId } from '@/core/common'
import PageContent from '@/components/PageContent'
import StatusBar from '@/components/common/StatusBar'
import playerState from '@/store/player/state'
import WearButton from '@/components/wear/WearButton'
import WearIconButton from '@/components/wear/WearIconButton'
import WearText from '@/components/wear/WearText'
import { WearSwipeBack } from '@/components/wear/WearScaffold'
import { pop } from '@/navigation'
import commonState from '@/store/common/state'
import { useWearBackHandler } from '@/utils/wearBack'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'

type ActiveId = 'hot' | 'new'

const getMusicInfo = (musicInfo: LX.Player.PlayMusic | null) => {
  if (!musicInfo) return null
  return 'progress' in musicInfo ? musicInfo.metadata.musicInfo : musicInfo
}

export default memo(({ componentId }: { componentId: string }) => {
  const [activeId, setActiveId] = useState<ActiveId>('hot')
  const [musicInfo, setMusicInfo] = useState<LX.Music.MusicInfo | null>(getMusicInfo(playerState.playMusicInfo.musicInfo))
  const [total, setTotal] = useState({ hot: 0, new: 0 })
  const t = useI18n()
  const { width: screenW } = useWindowDimensions()
  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)

  useEffect(() => {
    setComponentId(COMPONENT_IDS.comment, componentId)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleBack = useCallback(() => {
    void pop(commonState.componentIds.comment || componentId)
    return true
  }, [componentId])
  useWearBackHandler(handleBack, [handleBack])

  const toggleTab = useCallback((id: ActiveId) => { setActiveId(id) }, [])

  const refreshComment = useCallback(() => {
    if (!playerState.playMusicInfo.musicInfo) return
    let playerMusicInfo = playerState.playMusicInfo.musicInfo
    if ('progress' in playerMusicInfo) playerMusicInfo = playerMusicInfo.metadata.musicInfo
    if (musicInfo && musicInfo.id == playerMusicInfo.id) {
      toast(t('comment_refresh', { name: musicInfo.name }))
      return
    }
    setMusicInfo(playerMusicInfo)
  }, [musicInfo, t])

  const setHotTotal = useCallback((hot: number) => { setTotal(prev => ({ ...prev, hot })) }, [])
  const setNewTotal = useCallback((newCount: number) => { setTotal(prev => ({ ...prev, new: newCount })) }, [])

  const tabs = useMemo(() => ([
    { id: 'hot' as const, label: t('comment_tab_hot', { total: total.hot ? `(${total.hot})` : '' }) },
    { id: 'new' as const, label: t('comment_tab_new', { total: total.new ? `(${total.new})` : '' }) },
  ]), [total, t])

  return (
    <PageContent>
      <StatusBar />
      <WearSwipeBack onBack={handleBack} style={{ flex: 1, backgroundColor: WEAR_COLORS.background }}>
        {musicInfo == null
          ? (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <WearText color={WEAR_COLORS.onSurfaceVariant}>{t('comment_not support')}</WearText>
              </View>
            )
          : (
              <>
                <Header musicInfo={musicInfo} />
                {musicInfo.source == 'local'
                  ? (
                      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: padH }}>
                        <WearText variant="bodyMedium" style={{ textAlign: 'center' }} color={WEAR_COLORS.onSurfaceVariant}>{t('comment_not support')}</WearText>
                      </View>
                    )
                  : (
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: padH, marginTop: 4, marginBottom: 4 }}>
                          {tabs.map(({ id, label }) => (
                            <WearButton
                              key={id}
                              label={label}
                              minHeight={40}
                              variant={activeId == id ? 'tonal' : 'default'}
                              onPress={() => toggleTab(id)}
                              style={{ flex: 1, marginHorizontal: 3, paddingHorizontal: 10 }}
                            />
                          ))}
                          <View style={{ width: 44, alignItems: 'center', marginLeft: 4 }}>
                            <WearIconButton icon="available_updates" size={34} iconSize={18} variant="standard" onPress={refreshComment} color={WEAR_COLORS.onSurfaceVariant} />
                          </View>
                        </View>
                        <View style={{ flex: 1 }}>
                          {activeId == 'hot'
                            ? <CommentHot musicInfo={musicInfo as LX.Music.MusicInfoOnline} onUpdateTotal={setHotTotal} />
                            : <CommentNew musicInfo={musicInfo as LX.Music.MusicInfoOnline} onUpdateTotal={setNewTotal} />}
                        </View>
                      </View>
                    )}
              </>
            )}
      </WearSwipeBack>
    </PageContent>
  )
})
