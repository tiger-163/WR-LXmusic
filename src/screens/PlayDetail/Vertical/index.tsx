// husk 定制：Wear M3 方屏 —— 播放详情页（封面 / 歌词）切换逻辑重构。
// 原版：PagerView 左右滑动在「封面」与「歌词」两页间切换。
// 本分支：方屏上改为点按顶部的「封面 / 歌词」分段胶囊切换，避免滑动与手势冲突。
import { memo, useState, useRef, useMemo, useEffect } from 'react'
import { View, TouchableOpacity, AppState } from 'react-native'

import Header from './components/Header'
import Player from './Player'
import Pic from './Pic'
import Lyric from './Lyric'
import { screenkeepAwake, screenUnkeepAwake } from '@/utils/nativeModules/utils'
import commonState, { type InitState as CommonState } from '@/store/common/state'
import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'
import Text from '@/components/common/Text'
import { useWearM3Tokens } from '@/utils/wearM3'

const LyricPage = ({ activeIndex }: { activeIndex: number }) => {
  const initedRef = useRef(false)
  const lyric = useMemo(() => <Lyric />, [])
  switch (activeIndex) {
    // case 3:
    case 1:
      if (!initedRef.current) initedRef.current = true
      return lyric
    default:
      return initedRef.current ? lyric : null
  }
}

const PAGE_TABS = [
  { id: 0, key: 'player_cover' },
  { id: 1, key: 'player_lyric' },
] as const

// global.iskeep = false
export default memo(({ componentId }: { componentId: string }) => {
  const theme = useTheme()
  const t = useI18n()
  const wear = useWearM3Tokens()
  const [pageIndex, setPageIndex] = useState(0)
  const showLyricRef = useRef(false)

  const handlePageChange = (index: number) => {
    if (index == pageIndex) return
    setPageIndex(index)
    showLyricRef.current = index == 1
    if (showLyricRef.current) {
      screenkeepAwake()
    } else {
      screenUnkeepAwake()
    }
  }

  useEffect(() => {
    let appstateListener = AppState.addEventListener('change', (state) => {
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
      if (ids.comment) screenUnkeepAwake()
      else if (AppState.currentState == 'active') screenkeepAwake()
    }

    global.state_event.on('componentIdsUpdated', handleComponentIdsChange)

    return () => {
      global.state_event.off('componentIdsUpdated', handleComponentIdsChange)
      appstateListener.remove()
      screenUnkeepAwake()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <Header />
      <View style={styles.container}>
        {/* WM3 方屏：用分段胶囊切换封面/歌词，替代原来的左右滑动翻页 */}
        <View style={{ ...styles.tabBar, paddingHorizontal: wear.gap }}>
          {
            PAGE_TABS.map(tab => {
              const active = pageIndex == tab.id
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={{
                    ...styles.tab,
                    minHeight: wear.touchTarget * 0.8,
                    borderRadius: wear.pillRadius,
                    backgroundColor: active ? theme['c-primary-background'] : 'transparent',
                  }}
                  onPress={() => { handlePageChange(tab.id) }}
                >
                  <Text
                    style={styles.tabText}
                    size={12}
                    color={active ? theme['c-primary-font'] : theme['c-font-label']}
                  >{t(tab.key)}</Text>
                </TouchableOpacity>
              )
            })
          }
        </View>
        <View style={styles.pageContent}>
          {pageIndex == 0 ? <Pic componentId={componentId} /> : null}
          <View style={{ flex: 1, display: pageIndex == 1 ? 'flex' : 'none' }}>
            <LyricPage activeIndex={pageIndex} />
          </View>
        </View>
        <Player />
      </View>
    </>
  )
})

const styles = createStyle({
  container: {
    flex: 1,
    flexDirection: 'column',
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 2,
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2,
  },
  tabText: {
    textAlign: 'center',
  },
  pageContent: {
    flex: 1,
    flexDirection: 'column',
  },
})
