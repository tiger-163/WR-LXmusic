import { View } from 'react-native'
import Content from './Content'
import BottomNav from './BottomNav'
import PlayerBar from '@/components/player/PlayerBar'
import { createStyle } from '@/utils/tools'

// husk 定制：Wear M3 方屏布局 —— 页面内容 + 迷你播放条 + 底部导航
export default () => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Content />
      </View>
      <PlayerBar isHome />
      <BottomNav />
    </View>
  )
}

const styles = createStyle({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
})
