import { useEffect, useMemo, useState } from 'react'
import Search from '../Views/Search'
import SongList from '../Views/SongList'
import Mylist from '../Views/Mylist'
import Leaderboard from '../Views/Leaderboard'
import Setting from '../Views/Setting'
import Download from '../Views/Download'
import commonState, { type InitState as CommonState } from '@/store/common/state'
import { useSettingValue } from '@/store/setting/hook'


const Main = () => {
  const [id, setId] = useState(commonState.navActiveId)
  // husk 定制：下载开关关闭时不渲染下载页（横屏布局通过导航切换，避免残留入口）
  const enableDownload = useSettingValue('common.enableMusicExport')

  useEffect(() => {
    const handleUpdate = (id: CommonState['navActiveId']) => {
      requestAnimationFrame(() => {
        setId(id)
      })
    }
    global.state_event.on('navActiveIdUpdated', handleUpdate)
    return () => {
      global.state_event.off('navActiveIdUpdated', handleUpdate)
    }
  }, [])

  const component = useMemo(() => {
    switch (id) {
      case 'nav_songlist': return <SongList />
      case 'nav_top': return <Leaderboard />
      case 'nav_love': return <Mylist />
      case 'nav_download': return enableDownload ? <Download /> : <Search />
      case 'nav_setting': return <Setting />
      case 'nav_search':
      default: return <Search />
    }
  }, [id, enableDownload])

  return component
}


export default Main

