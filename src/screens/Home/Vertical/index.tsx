import { View } from 'react-native'
import Main from './Main'
import PlayerBar from '@/components/player/PlayerBar'
import { createStyle } from '@/utils/tools'
import { WEAR_COLORS } from '@/config/wearM3'
import StatusBar from '@/components/common/StatusBar'

// husk 定制：官方 Wear Material 3 主骨架 —— 垂直浏览列表（Hub）/ 子页 + 底部 Now Playing Chip。
// 彻底移除手机式底部 Tab 导航栏、汉堡抽屉标题栏。
export default () => {
  return (
    <View style={styles.container}>
      <StatusBar />
      <View style={styles.content}>
        <Main />
      </View>
      <PlayerBar isHome />
    </View>
  )
}

const styles = createStyle({
  container: {
    flex: 1,
    backgroundColor: WEAR_COLORS.background,
  },
  content: {
    flex: 1,
  },
})
