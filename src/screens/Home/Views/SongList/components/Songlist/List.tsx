import { useRef, useState, useMemo, forwardRef, useImperativeHandle } from 'react'
import { FlatList, View, RefreshControl, type FlatListProps } from 'react-native'
import ListItem from './ListItem'
import { type ListInfoItem } from '@/store/songlist/state'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'
import Text from '@/components/common/Text'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'
import { useWindowDimensions } from 'react-native'

type FlatListType = FlatListProps<ListInfoItem>

export interface ListProps {
  onRefresh: () => void
  onLoadMore: () => void
  onOpenDetail: (item: ListInfoItem, index: number) => void
}
export type Status = 'loading' | 'refreshing' | 'end' | 'error' | 'idle'

export interface ListType {
  setList: (list: ListInfoItem[], showSource?: boolean) => void
  setStatus: (val: Status) => void
}

export default forwardRef<ListType, ListProps>(({ onRefresh, onLoadMore, onOpenDetail }, ref) => {
  const flatListRef = useRef<FlatList>(null)
  const [currentList, setCurrentList] = useState<ListInfoItem[]>([])
  const [showSource, setShowSource] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const theme = useTheme()
  const { width: screenW } = useWindowDimensions()
  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)

  useImperativeHandle(ref, () => ({
    setList(list, showSource = false) {
      setCurrentList(list)
      setShowSource(showSource)
    },
    setStatus(val) {
      setStatus(val)
    },
  }))

  const handleLoadMore = () => {
    if (status != 'idle') return
    onLoadMore()
  }

  const renderItem: FlatListType['renderItem'] = ({ item, index }) => (
    <ListItem
      item={item}
      index={index}
      width={screenW - padH * 2}
      showSource={showSource}
      onPress={onOpenDetail}
    />
  )
  const getkey: FlatListType['keyExtractor'] = item => item.id
  const refreshControl = useMemo(() => (
    <RefreshControl
      colors={[WEAR_COLORS.primary]}
      progressBackgroundColor={WEAR_COLORS.surfaceContainer}
      refreshing={status == 'refreshing'}
      onRefresh={onRefresh}
    />
  ), [status, onRefresh])

  const footerComponent = useMemo(() => {
    let label: FooterLabel
    switch (status) {
      case 'refreshing': return null
      case 'loading': label = 'list_loading'; break
      case 'end': label = 'list_end'; break
      case 'error': label = 'list_error'; break
      default: label = null
    }
    return (
      <View style={{ width: '100%' }}>
        <Footer label={label} onLoadMore={onLoadMore} />
      </View>
    )
  }, [onLoadMore, status])

  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <FlatList
        ref={flatListRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: padH, paddingTop: 4, paddingBottom: 16 }}
        data={currentList}
        numColumns={1}
        maxToRenderPerBatch={6}
        windowSize={8}
        removeClippedSubviews={true}
        renderItem={renderItem}
        keyExtractor={getkey}
        onEndReachedThreshold={0.6}
        onEndReached={handleLoadMore}
        refreshControl={refreshControl}
        ListFooterComponent={footerComponent}
      />
    </View>
  )
})

type FooterLabel = 'list_loading' | 'list_end' | 'list_error' | null
const Footer = ({ label, onLoadMore }: { label: FooterLabel, onLoadMore: () => void }) => {
  const t = useI18n()
  return label
    ? (
        <View>
          <Text onPress={() => { if (label == 'list_error') onLoadMore() }} style={{ textAlign: 'center', padding: 14, fontSize: 13, lineHeight: 18 }} color={WEAR_COLORS.onSurfaceVariant}>{t(label)}</Text>
        </View>
      )
    : null
}
