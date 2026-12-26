// husk 定制：Wear M3 方屏 —— 底部导航栏（WM3 操作逻辑重构）。
// 取代原「左右滑动 PagerView 翻页」：方屏上用一个常驻底栏点击切换页面，
// 高亮为 M3 胶囊指示器，每个按钮都有足够大的触控区。
import { memo } from 'react'
import { ScrollView, TouchableOpacity, View } from 'react-native'
import { useI18n } from '@/lang'
import { useNavActiveId } from '@/store/common/hook'
import { useTheme } from '@/store/theme/hook'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import { createStyle } from '@/utils/tools'
import { NAV_MENUS, type NAV_ID_Type } from '@/config/constant'
import { setNavActiveId } from '@/core/common'
import { useSettingValue } from '@/store/setting/hook'
import { useWearM3Tokens } from '@/utils/wearM3'

const NavItem = memo(({ id, icon, active }: { id: NAV_ID_Type, icon: string, active: boolean }) => {
  const t = useI18n()
  const theme = useTheme()
  const wear = useWearM3Tokens()
  const handlePress = () => {
    if (active) return
    global.app_event.changeMenuVisible(false)
    setNavActiveId(id)
  }
  return (
    <TouchableOpacity
      style={{
        ...styles.item,
        minHeight: wear.touchTarget + 12,
        backgroundColor: active ? theme['c-primary-background'] : 'transparent',
        borderRadius: wear.pillRadius,
      }}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={handlePress}
    >
      <Icon name={icon} size={16} color={active ? theme['c-primary-font'] : theme['c-font-label']} />
      <Text
        style={styles.label}
        size={10}
        color={active ? theme['c-primary-font'] : theme['c-font-label']}
        numberOfLines={1}
      >{t(id)}</Text>
    </TouchableOpacity>
  )
})

export default memo(() => {
  const theme = useTheme()
  const activeId = useNavActiveId()
  const enableDownload = useSettingValue('common.enableMusicExport')
  const menus = NAV_MENUS.filter(menu => enableDownload || menu.id != 'nav_download')

  return (
    <View style={{ ...styles.container, backgroundColor: theme['c-content-background'] }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={styles.content}
      >
        {menus.map(menu => (
          <NavItem key={menu.id} id={menu.id} icon={menu.icon} active={activeId == menu.id} />
        ))}
      </ScrollView>
    </View>
  )
})

const styles = createStyle({
  container: {
    flexGrow: 0,
    flexShrink: 0,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 4,
    paddingVertical: 3,
    alignItems: 'center',
  },
  item: {
    flex: 1,
    minWidth: 46,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 2,
    textAlign: 'center',
  },
})
