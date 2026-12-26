// husk 定制：Wear M3 方屏 —— 顶部标题栏（WM3 重构）。
// 页面切换改走底部导航栏后，标题栏不再需要「汉堡菜单」；
// 标题居中 + 左侧返回/菜单入口保留（到空列表时仍可唤出抽屉），
// 搜索页把来源切换塞进标题栏右侧。
import { View, TouchableOpacity } from 'react-native'
import { useTheme } from '@/store/theme/hook'
import { useNavActiveId, useStatusbarHeight } from '@/store/common/hook'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import StatusBar from '@/components/common/StatusBar'
import { scaleSizeH } from '@/utils/pixelRatio'
import { HEADER_HEIGHT } from '@/config/constant'
import { useWearM3Tokens } from '@/utils/wearM3'
import { setNavActiveId } from '@/core/common'

const Header = () => {
  const theme = useTheme()
  const id = useNavActiveId()
  const t = useI18n()
  const statusBarHeight = useStatusbarHeight()
  const wear = useWearM3Tokens()

  const openMenu = () => {
    global.app_event.changeMenuVisible(true)
  }
  const goBack = () => {
    if (id == 'nav_setting') setNavActiveId('nav_search')
  }

  return (
    <>
      <StatusBar />
      <View style={{ ...styles.container, height: scaleSizeH(HEADER_HEIGHT) + statusBarHeight, paddingTop: statusBarHeight }}>
        <View style={styles.left}>
          {
            id == 'nav_setting'
              ? (
                <TouchableOpacity style={styles.iconBtn} onPress={goBack}>
                  <Icon color={theme['c-font']} name="chevron-left" size={18} />
                </TouchableOpacity>
                )
              : null
          }
        </View>
        <TouchableOpacity style={styles.titleBtn} onPress={openMenu}>
          <Text style={styles.title} size={18} numberOfLines={1}>{t(id)}</Text>
        </TouchableOpacity>
        <View style={styles.right}>
          <TouchableOpacity style={styles.iconBtn} onPress={openMenu}>
            <Icon color={theme['c-font-label']} name="menu" size={16} />
          </TouchableOpacity>
        </View>
      </View>
    </>
  )
}

const styles = createStyle({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    zIndex: 10,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 44,
    height: '100%',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: 44,
    height: '100%',
  },
  iconBtn: {
    width: 40,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBtn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
})

export default Header
