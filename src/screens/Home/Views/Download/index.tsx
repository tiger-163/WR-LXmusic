import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, TouchableOpacity, View } from 'react-native'
import Text from '@/components/common/Text'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
import { scaleSizeH } from '@/utils/pixelRatio'
import { useDownloadList } from '@/store/download/hook'
import { clearCompletedTasks } from '@/store/download/action'
import {
  pauseTask,
  resumeTask,
  retryTask,
  removeTask,
  showTaskFilePath,
  consumePendingJumpId,
} from '@/core/download'
import { useWearM3Tokens } from '@/utils/wearM3'

type Tab = 'all' | 'running' | 'completed' | 'error'
const ITEM_HEIGHT = scaleSizeH(64)

const getQualityLabel = (q: string) => {
  if (q == 'flac24bit') return 'Hi-Res'
  return q.toUpperCase()
}

const ActionBtn = ({ label, onPress }: { label: string, onPress: () => void }) => {
  const theme = useTheme()
  const wear = useWearM3Tokens()
  return (
    <TouchableOpacity style={{
      ...styles.actionBtn,
      ...(wear.enabled ? { borderRadius: wear.pillRadius, minHeight: wear.touchTarget, backgroundColor: theme['c-primary-background'] } : null),
    }} onPress={onPress}>
      <Text size={11} color={theme['c-primary-dark-100']}>{label}</Text>
    </TouchableOpacity>
  )
}

export default () => {
  const t = useI18n()
  const theme = useTheme()
  const wear = useWearM3Tokens()
  const list = useDownloadList()
  const [tab, setTab] = useState<Tab>('all')
  const listRef = useRef<FlatList<LX.Download.ListItem>>(null)
  const jumpIdRef = useRef<string | null>(null)

  const tabs: Array<{ id: Tab, label: string }> = useMemo(() => [
    { id: 'all', label: t('download_tab_all') },
    { id: 'running', label: t('download_tab_running') },
    { id: 'completed', label: t('download_tab_completed') },
    { id: 'error', label: t('download_tab_error') },
  ], [t])

  const filtered = useMemo(() => {
    switch (tab) {
      case 'running': return list.filter(item => !item.isComplate && (item.status == 'run' || item.status == 'waiting' || item.status == 'pause'))
      case 'completed': return list.filter(item => item.isComplate)
      case 'error': return list.filter(item => item.status == 'error')
      default: return list
    }
  }, [list, tab])

  // 下载后跳转请求：切到全部并滚动定位到对应歌曲
  useEffect(() => {
    const doJump = (id: string) => {
      jumpIdRef.current = id
      setTab('all')
      const index = list.findIndex(item => item.id == id)
      if (index >= 0) requestAnimationFrame(() => listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.4 }))
    }
    const handleJump = (id: string) => doJump(id)
    global.state_event.on('downloadJumpRequested', handleJump)
    // 挂载时消费可能先于监听发出的跳转请求
    const pending = consumePendingJumpId()
    if (pending) doJump(pending)
    return () => { global.state_event.off('downloadJumpRequested', handleJump) }
  }, [list])

  const renderItem = useCallback(({ item }: { item: LX.Download.ListItem }) => {
    const isCompleted = item.isComplate
    const isRunning = item.status == 'run' || item.status == 'waiting'
    return (
      <View style={{
        ...styles.item,
        height: wear.enabled ? Math.max(ITEM_HEIGHT, wear.touchTarget) : ITEM_HEIGHT,
        borderBottomColor: theme['c-border-background'],
        ...(wear.enabled ? { borderRadius: wear.itemRadius, marginHorizontal: 4, marginVertical: 1, borderBottomWidth: 0, backgroundColor: theme['c-primary-background'] } : null),
      }}>
        <View style={styles.sn}><Text size={13} color={theme['c-300']}>{list.indexOf(item) + 1}</Text></View>
        <View style={styles.info}>
          <Text size={14} numberOfLines={1}>{item.metadata.musicInfo.name}</Text>
          <Text size={11} color={theme['c-400']} numberOfLines={1}>
            {item.metadata.musicInfo.singer} · {getQualityLabel(item.metadata.quality)}
          </Text>
          <Text size={10} color={isCompleted ? theme['c-primary-dark-100'] : (item.status == 'error' ? theme['c-600'] : theme['c-400'])} numberOfLines={1}>
            {item.statusText}
          </Text>
        </View>
        <View style={styles.actions}>
          { isCompleted
            ? <View style={styles.actionBtn} />
            : isRunning
              ? <ActionBtn label={t('download_action_pause')} onPress={() => pauseTask(item.id)} />
              : item.status == 'pause'
                ? <ActionBtn label={t('download_action_resume')} onPress={() => resumeTask(item.id)} />
                : <ActionBtn label={t('download_action_retry')} onPress={() => retryTask(item.id)} />
          }
          <ActionBtn label={t('download_action_path')} onPress={() => { void showTaskFilePath(item.id) }} />
          <ActionBtn label={t('download_action_remove')} onPress={() => removeTask(item.id)} />
        </View>
      </View>
    )
  }, [t, theme, list])

  return (
    <View style={{ ...styles.container, backgroundColor: theme['c-content-background'] }}>
      <View style={styles.header}>
        <Text size={18} style={styles.title}>{t('download_page_title')}</Text>
        <TouchableOpacity onPress={() => clearCompletedTasks()}>
          <Text size={12} color={theme['c-400']}>{t('download_clear_completed')}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.tabBar}>
        {tabs.map(tabItem => (
          <TouchableOpacity
            key={tabItem.id}
            style={{
              ...styles.tab,
              borderBottomColor: tab == tabItem.id ? theme['c-primary-dark-100'] : 'transparent',
              ...(wear.enabled ? { borderRadius: wear.pillRadius, marginHorizontal: 2, marginVertical: 4, borderBottomWidth: 0, backgroundColor: tab == tabItem.id ? theme['c-primary-background'] : 'transparent', minHeight: wear.touchTarget, justifyContent: 'center' } : null),
            }}
            onPress={() => setTab(tabItem.id)}>
            <Text size={13} color={tab == tabItem.id ? theme['c-primary-dark-100'] : theme['c-400']}>{tabItem.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {
        filtered.length
          ? <FlatList
              ref={listRef}
              data={filtered}
              keyExtractor={item => item.id}
              renderItem={renderItem}
              getItemLayout={(_, index) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index })}
              onScrollToIndexFailed={info => { setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.4 }), 100) }}
            />
          : <View style={styles.empty}><Text size={20} color={theme['c-300']}>{t('download_empty')}</Text></View>
      }
    </View>
  )
}

const styles = createStyle({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  title: { fontWeight: 'bold' },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 2,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  sn: { width: 26, alignItems: 'center' },
  info: { flex: 1, justifyContent: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center' },
  actionBtn: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, minWidth: 38 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
})
