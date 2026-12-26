import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, View, useWindowDimensions } from 'react-native'
import WearText from '@/components/wear/WearText'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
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
import { WearButton, WearCompactButton, WearListHeader } from '@/components/wear'
import { WEAR_COLORS, WEAR_SHAPE } from '@/config/wearM3'

type Tab = 'all' | 'running' | 'completed' | 'error'

const getQualityLabel = (q: string) => {
  if (q == 'flac24bit') return 'Hi-Res'
  return q.toUpperCase()
}

const ActionChip = ({ label, onPress }: { label: string, onPress: () => void }) => (
  <WearCompactButton label={label} onPress={onPress} style={{ marginLeft: 4 }} />
)

export default () => {
  const t = useI18n()
  const { width: screenW } = useWindowDimensions()
  const padH = Math.round(screenW * 0.052)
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

  useEffect(() => {
    const doJump = (id: string) => {
      jumpIdRef.current = id
      setTab('all')
      const index = list.findIndex(item => item.id == id)
      if (index >= 0) requestAnimationFrame(() => listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.4 }))
    }
    global.state_event.on('downloadJumpRequested', doJump)
    const pending = consumePendingJumpId()
    if (pending) doJump(pending)
    return () => { global.state_event.off('downloadJumpRequested', doJump) }
  }, [list])

  const renderItem = useCallback(({ item }: { item: LX.Download.ListItem }) => {
    const isCompleted = item.isComplate
    const isRunning = item.status == 'run' || item.status == 'waiting'
    return (
      <View style={{
        borderRadius: WEAR_SHAPE.large,
        marginVertical: 2,
        backgroundColor: WEAR_COLORS.surfaceContainer,
        paddingLeft: 14,
        paddingRight: 10,
        paddingTop: 8,
        paddingBottom: 6,
      }}>
        <WearText variant="labelMedium" color={WEAR_COLORS.onSurface} numberOfLines={1}>{item.metadata.musicInfo.name}</WearText>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2, justifyContent: 'space-between' }}>
          <WearText variant="labelSmall" color={WEAR_COLORS.onSurfaceVariant} numberOfLines={1} style={{ flex: 1 }}>
            {`${item.metadata.musicInfo.singer} · ${getQualityLabel(item.metadata.quality)}`}
          </WearText>
          <WearText variant="bodySmall" color={isCompleted ? WEAR_COLORS.primary : WEAR_COLORS.onSurfaceVariant} numberOfLines={1} style={{ marginLeft: 6 }}>
            {item.statusText}
          </WearText>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: 2 }}>
          { !isCompleted
            ? isRunning
              ? <ActionChip label={t('download_action_pause')} onPress={() => pauseTask(item.id)} />
              : item.status == 'pause'
                ? <ActionChip label={t('download_action_resume')} onPress={() => resumeTask(item.id)} />
                : <ActionChip label={t('download_action_retry')} onPress={() => retryTask(item.id)} />
            : null
          }
          <ActionChip label={t('download_action_path')} onPress={() => { void showTaskFilePath(item.id) }} />
          <ActionChip label={t('download_action_remove')} onPress={() => removeTask(item.id)} />
        </View>
      </View>
    )
  }, [t])

  return (
    <View style={{ ...styles.container, backgroundColor: WEAR_COLORS.background }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: padH, paddingLeft: Math.max(0, padH - 8) }}>
        <View style={{ flex: 1 }}>
          <WearListHeader title={t('download_page_title')} marginLeft={8} />
        </View>
        <WearCompactButton label={t('download_clear_completed')} onPress={() => clearCompletedTasks()} />
      </View>
      <View style={{ paddingHorizontal: padH, flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4, justifyContent: 'space-between' }}>
        {tabs.map(tabItem => (
          <View key={tabItem.id} style={{ width: '48.5%', marginBottom: 2 }}>
            <WearButton
              label={tabItem.label}
              centered
              variant={tab == tabItem.id ? 'tonal' : 'default'}
              minHeight={44}
              onPress={() => setTab(tabItem.id)}
            />
          </View>
        ))}
      </View>
      {
        filtered.length
          ? <FlatList
              ref={listRef}
              data={filtered}
              keyExtractor={item => item.id}
              renderItem={renderItem}
              contentContainerStyle={{ paddingHorizontal: padH, paddingBottom: 16 }}
              onScrollToIndexFailed={info => { setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.4 }), 100) }}
            />
          : <View style={styles.empty}><WearText variant="titleMedium" color={WEAR_COLORS.onSurfaceVariant}>{t('download_empty')}</WearText></View>
      }
    </View>
  )
}

const styles = createStyle({
  container: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
})
