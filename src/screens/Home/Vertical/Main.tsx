import { useCallback, useEffect, useState } from 'react'
import { ScrollView, View, useWindowDimensions } from 'react-native'
import Search from '../Views/Search'
import SongList from '../Views/SongList'
import Mylist from '../Views/Mylist'
import Leaderboard from '../Views/Leaderboard'
import Setting from '../Views/Setting'
import Download from '../Views/Download'
import { type InitState as CommonState } from '@/store/common/state'
import { createStyle } from '@/utils/tools'
import { useSettingValue } from '@/store/setting/hook'
import { useNavActiveId } from '@/store/common/hook'
import { setNavActiveId } from '@/core/common'
import { useI18n } from '@/lang'
import { NAV_MENUS, type NAV_ID_Type } from '@/config/constant'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'
import { WearButton, TimeText, WearPageHeader, WearSwipeBack } from '@/components/wear'
import { useWearBackHandler } from '@/utils/wearBack'

// 官方 Wear 媒体/工具应用 Browse 主页：垂直全宽 Button 列表，点击钻入子页，右滑/返回键回主页。
const HUB_ITEMS: Array<{ id: NAV_ID_Type, icon: string }> = [
  { id: 'nav_search', icon: 'search-2' },
  { id: 'nav_songlist', icon: 'album' },
  { id: 'nav_top', icon: 'leaderboard' },
  { id: 'nav_love', icon: 'love' },
  { id: 'nav_download', icon: 'download-2' },
  { id: 'nav_setting', icon: 'setting' },
]

const renderPage = (id: CommonState['navActiveId']) => {
  switch (id) {
    case 'nav_songlist': return <SongList />
    case 'nav_top': return <Leaderboard />
    case 'nav_love': return <Mylist />
    case 'nav_download': return <Download />
    case 'nav_setting': return <Setting />
    case 'nav_search':
    default: return <Search />
  }
}

const HomeHub = ({ onOpen }: { onOpen: (id: NAV_ID_Type) => void }) => {
  const t = useI18n()
  const { width: screenW } = useWindowDimensions()
  const enableDownload = useSettingValue('common.enableMusicExport')
  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: WEAR_COLORS.background }}
      contentContainerStyle={{
        paddingHorizontal: padH,
        paddingTop: 10,
        paddingBottom: 20,
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="always"
    >
      <TimeText />
      <View style={{ height: 14 }} />
      {HUB_ITEMS.filter(item => enableDownload || item.id != 'nav_download').map((item, index) => (
        <View key={item.id} style={{ marginBottom: index === 0 || index === 4 ? WEAR_SIZE.gapGroup : WEAR_SIZE.gapSameGroup, marginTop: index === 4 ? WEAR_SIZE.gapSameGroup : 0 }}>
          <WearButton
            icon={item.icon}
            label={t(item.id)}
            variant="default"
            onPress={() => onOpen(item.id)}
          />
        </View>
      ))}
    </ScrollView>
  )
}

const Main = () => {
  const navActiveId = useNavActiveId()
  const enableDownload = useSettingValue('common.enableMusicExport')
  const [inHub, setInHub] = useState(true)
  const [mountedIds, setMountedIds] = useState<Array<CommonState['navActiveId']>>([])

  const activeId: CommonState['navActiveId'] = navActiveId == 'nav_download' && !enableDownload ? 'nav_search' : navActiveId

  // 外部（如下载完成跳转、其它页面 setNavActiveId）主动切换页面时进入对应子页
  useEffect(() => {
    const handleNav = () => setInHub(false)
    global.state_event.on('navActiveIdUpdated', handleNav)
    return () => { global.state_event.off('navActiveIdUpdated', handleNav) }
  }, [])

  useEffect(() => {
    setMountedIds(prev => prev.includes(activeId) ? prev : [...prev, activeId])
  }, [activeId])

  const openPage = useCallback((id: NAV_ID_Type) => {
    setInHub(false)
    setNavActiveId(id)
  }, [])

  const goHub = useCallback(() => {
    setInHub(true)
  }, [])

  useWearBackHandler(useCallback(() => {
    if (!inHub) {
      setInHub(true)
      return true
    }
    return false
  }, [inHub]), [inHub])

  return (
    <View style={styles.container}>
      <View style={{ flex: 1, display: inHub ? 'flex' : 'none' }}>
        <HomeHub onOpen={openPage} />
      </View>
      <View style={{ flex: 1, display: inHub ? 'none' : 'flex' }}>
        <WearSwipeBack onBack={goHub} enabled={!inHub} style={{ flex: 1, backgroundColor: WEAR_COLORS.background }}>
          <WearPageHeader onBack={goHub} />
          <View style={styles.pageHost}>
            {mountedIds.map(id => (
              <View
                key={id}
                collapsable={false}
                style={[styles.page, { display: id == activeId ? 'flex' : 'none' }]}
              >
                {renderPage(id)}
              </View>
            ))}
          </View>
        </WearSwipeBack>
      </View>
    </View>
  )
}

const styles = createStyle({
  container: {
    flex: 1,
    backgroundColor: WEAR_COLORS.background,
  },
  pageHost: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
})

export default Main
