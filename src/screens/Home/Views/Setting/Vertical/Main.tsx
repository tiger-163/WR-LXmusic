// husk 定制：Wear M3 方屏 —— 设置页操作逻辑重构。
// 原版：一个长 FlatList 把全部分组的设置项一次性纵向铺开（小方屏上要滑很久才能找到目标）。
// 本分支：改成「设置入口列表 → 点击进入对应设置分组（二级页面）」。
// 二级页面顶部有返回按钮，返回后回到入口列表。
import { memo, useCallback, useEffect, useState } from 'react'
import { ScrollView, TouchableOpacity, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import { useI18n } from '@/lang'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'
import { useWearM3Tokens } from '@/utils/wearM3'
import { SETTING_SCREENS, type SettingScreenIds } from '../Main'
import Basic from '../settings/Basic'
import Experimental from '../settings/Experimental'
import Player from '../settings/Player'
import LyricDesktop from '../settings/LyricDesktop'
import Search from '../settings/Search'
import List from '../settings/List'
import Sync from '../settings/Sync'
import Backup from '../settings/Backup'
import Other from '../settings/Other'
import Version from '../settings/Version'
import About from '../settings/About'

const renderSetting = (id: SettingScreenIds) => {
  switch (id) {
    case 'experimental': return <Experimental />
    case 'player': return <Player />
    case 'lyric_desktop': return <LyricDesktop />
    case 'search': return <Search />
    case 'list': return <List />
    case 'sync': return <Sync />
    case 'backup': return <Backup />
    case 'other': return <Other />
    case 'version': return <Version />
    case 'about': return <About />
    case 'basic':
    default: return <Basic />
  }
}

const EntryItem = memo(({ id, onPress }: { id: SettingScreenIds, onPress: (id: SettingScreenIds) => void }) => {
  const theme = useTheme()
  const t = useI18n()
  const wear = useWearM3Tokens()
  return (
    <TouchableOpacity
      style={{
        ...styles.entry,
        borderRadius: wear.cardRadius,
        minHeight: wear.touchTarget,
        backgroundColor: theme['c-primary-background'],
      }}
      onPress={() => { onPress(id) }}
    >
      <Text style={styles.entryText} numberOfLines={1}>{t(`setting_${id}`)}</Text>
      <Icon name="chevron-right" size={12} color={theme['c-font-label']} />
    </TouchableOpacity>
  )
})

// 返回按钮（二级页面）
const BackBar = ({ id, onBack }: { id: SettingScreenIds, onBack: () => void }) => {
  const theme = useTheme()
  const t = useI18n()
  const wear = useWearM3Tokens()
  return (
    <TouchableOpacity style={{ ...styles.backBar, borderRadius: wear.pillRadius, backgroundColor: theme['c-primary-background'] }} onPress={onBack}>
      <Icon name="chevron-left" size={14} color={theme['c-primary-font']} />
      <Text style={styles.backText} size={14} color={theme['c-primary-font']} numberOfLines={1}>{t(`setting_${id}`)}</Text>
    </TouchableOpacity>
  )
}

export default () => {
  const wear = useWearM3Tokens()
  const [activeId, setActiveId] = useState<SettingScreenIds | null>(null)

  const handlePress = useCallback((id: SettingScreenIds) => {
    global.lx.settingActiveId = id
    setActiveId(id)
  }, [])
  const handleBack = useCallback(() => {
    setActiveId(null)
  }, [])

  // 从其它页面（如设置入口）回来时重置到列表
  useEffect(() => {
    const handleNav = (id: string) => {
      if (id != 'nav_setting') setActiveId(null)
    }
    global.state_event.on('navActiveIdUpdated', handleNav)
    return () => { global.state_event.off('navActiveIdUpdated', handleNav) }
  }, [])

  if (!activeId) {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={{ ...styles.content, paddingHorizontal: wear.padH, paddingVertical: wear.padV }} keyboardShouldPersistTaps="always">
        {
          SETTING_SCREENS.map(id => <EntryItem key={id} id={id} onPress={handlePress} />)
        }
      </ScrollView>
    )
  }

  return (
    <View style={styles.container}>
      <BackBar id={activeId} onBack={handleBack} />
      <ScrollView style={styles.scroll} contentContainerStyle={{ ...styles.content, paddingHorizontal: wear.padH, paddingVertical: wear.padV }} keyboardShouldPersistTaps="always">
        {renderSetting(activeId)}
      </ScrollView>
    </View>
  )
}

const styles = createStyle({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: 4,
    paddingBottom: 8,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 6,
  },
  entryText: {
    flex: 1,
  },
  backBar: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 8,
    marginTop: 4,
    marginBottom: 2,
  },
  backText: {
    marginLeft: 2,
  },
})
