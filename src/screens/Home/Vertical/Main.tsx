// husk 定制：Wear M3 方屏 —— 页面切换逻辑重构。
// 原版：左右滑动 PagerView 翻页（依赖手势滑动，小方屏上容易误触、且滑动区域被列表抢占）。
// 本分支：改用底部导航栏（BottomNav）点按切换页面，页面切换无滑动手势，
// 进入过的页面保持挂载（与原 PagerView offscreenPageLimit 行为一致，避免切回时重拉数据）。
import { useEffect, useMemo, useState } from 'react'
import { View } from 'react-native'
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

const Main = () => {
  const navActiveId = useNavActiveId()
  const enableDownload = useSettingValue('common.enableMusicExport')
  const [mountedIds, setMountedIds] = useState<Array<CommonState['navActiveId']>>([])

  // 下载开关关闭时，若当前停留在下载页则回退到搜索页
  const activeId: CommonState['navActiveId'] = navActiveId == 'nav_download' && !enableDownload ? 'nav_search' : navActiveId

  useEffect(() => {
    setMountedIds(prev => prev.includes(activeId) ? prev : [...prev, activeId])
  }, [activeId])

  const ids = useMemo(() => Array.from(new Set([activeId, ...mountedIds])), [activeId, mountedIds])

  return (
    <View style={styles.container}>
      {
        ids.map(id => (
          <View
            key={id}
            collapsable={false}
            style={{ ...styles.page, display: id == activeId ? 'flex' : 'none' }}
          >
            {renderPage(id)}
          </View>
        ))
      }
    </View>
  )
}

const styles = createStyle({
  container: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
})

export default Main
