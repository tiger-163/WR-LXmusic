import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { View } from 'react-native'
import { type InitState } from '@/store/hotSearch/state'
import { useI18n } from '@/lang'
import { clearHistoryList, getSearchHistory, removeHistoryWord } from '@/core/search/search'
import WearButton from '@/components/wear/WearButton'
import WearCompactButton from '@/components/wear/WearCompactButton'
import WearListHeader from '@/components/wear/WearListHeader'

export type List = NonNullable<InitState['sourceList'][keyof InitState['sourceList']]>

interface HistorySearchProps {
  onSearch: (keyword: string) => void
}
export interface HistorySearchType {
  show: () => void
}

export default forwardRef<HistorySearchType, HistorySearchProps>((props, ref) => {
  const [list, setList] = useState<List>([])
  const isUnmountedRef = useRef(false)
  const t = useI18n()

  useImperativeHandle(ref, () => ({
    show() {
      void getSearchHistory().then((list) => {
        if (isUnmountedRef.current) return
        setList(list)
      })
    },
  }), [])

  useEffect(() => {
    isUnmountedRef.current = false
    return () => { isUnmountedRef.current = true }
  }, [])

  const handleClear = () => {
    clearHistoryList()
    setList([])
  }

  const handleRemove = useCallback((keyword: string) => {
    setList(list => {
      const next = [...list]
      const index = next.indexOf(keyword)
      if (index >= 0) {
        next.splice(index, 1)
        removeHistoryWord(index)
      }
      return next
    })
  }, [])

  if (!list.length) return null
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}><WearListHeader title={t('search_history_search')} marginLeft={8} /></View>
        <WearCompactButton icon="eraser" onPress={handleClear} />
      </View>
      <View style={{ marginTop: 4 }}>
        {list.map(keyword => (
          <WearButton
            key={keyword}
            label={keyword}
            onPress={() => { props.onSearch(keyword) }}
            onLongPress={() => { handleRemove(keyword) }}
            style={{ marginVertical: 2 }}
          />
        ))}
      </View>
    </View>
  )
})
