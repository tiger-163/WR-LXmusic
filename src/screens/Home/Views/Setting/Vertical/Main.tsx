import { memo, useCallback, useEffect, useState } from 'react'
import { ScrollView, View, useWindowDimensions } from 'react-native'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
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
import { WearButton, WearCompactButton, WearListHeader } from '@/components/wear'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'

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
  const t = useI18n()
  return (
    <View style={{ marginBottom: WEAR_SIZE.gapSameGroup }}>
      <WearButton label={t(`setting_${id}`)} trailingIcon="chevron-right" onPress={() => onPress(id)} />
    </View>
  )
})

// husk 定制：官方 Wear 设置 —— 分组入口垂直 Button 列表（26dp 圆角、52dp 高）+ 扁平二级设置列表。
export default () => {
  const t = useI18n()
  const { width: screenW } = useWindowDimensions()
  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)
  const [activeId, setActiveId] = useState<SettingScreenIds | null>(null)

  const handlePress = useCallback((id: SettingScreenIds) => {
    global.lx.settingActiveId = id
    setActiveId(id)
  }, [])
  const handleBack = useCallback(() => {
    setActiveId(null)
  }, [])

  useEffect(() => {
    const handleNav = (id: string) => {
      if (id != 'nav_setting') setActiveId(null)
    }
    global.state_event.on('navActiveIdUpdated', handleNav)
    return () => { global.state_event.off('navActiveIdUpdated', handleNav) }
  }, [])


  if (!activeId) {
    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingHorizontal: padH, paddingTop: 4, paddingBottom: 20 }}
        keyboardShouldPersistTaps="always"
      >
        <WearListHeader title={t('nav_setting')} marginLeft={6} />
        <View style={{ height: 4 }} />
        {SETTING_SCREENS.map(id => <EntryItem key={id} id={id} onPress={handlePress} />)}
      </ScrollView>
    )
  }

  return (
    <View style={styles.container}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: padH, marginTop: 2, marginBottom: 4 }}>
        <WearCompactButton icon="chevron-left" label={t('back')} onPress={handleBack} style={{ marginRight: 10 }} />
        <View style={{ flex: 1 }} />
      </View>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingHorizontal: padH, paddingBottom: 24 }}
        keyboardShouldPersistTaps="always"
      >
        {renderSetting(activeId)}
      </ScrollView>
      <View style={{ height: 0, backgroundColor: WEAR_COLORS.background }} />
    </View>
  )
}

const styles = createStyle({
  container: {
    flex: 1,
    backgroundColor: WEAR_COLORS.background,
  },
  scroll: {
    flex: 1,
  },
})
