import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { View } from 'react-native'
import { type Source, type InitState } from '@/store/hotSearch/state'
import { getList } from '@/core/hotSearch'
import { useI18n } from '@/lang'
import WearButton from '@/components/wear/WearButton'
import WearListHeader from '@/components/wear/WearListHeader'

export interface HotSearchType {
  show: (source: Source) => void
}
type ListProps = { onSearch: (keyword: string) => void }
export type List = NonNullable<InitState['sourceList'][keyof InitState['sourceList']]>

export default forwardRef<HotSearchType, ListProps>((props, ref) => {
  const [list, setList] = useState<List>([])
  const t = useI18n()
  const isUnmountedRef = useRef(false)
  useEffect(() => {
    isUnmountedRef.current = false
    return () => { isUnmountedRef.current = true }
  }, [])

  useImperativeHandle(ref, () => ({
    show(source) {
      void getList(source).then((list) => {
        if (isUnmountedRef.current) return
        setList(list)
      })
    },
  }), [])

  if (!list.length) return null
  return (
    <View style={{ marginBottom: 8 }}>
      <WearListHeader title={t('search_hot_search')} marginLeft={8} />
      {list.map(keyword => (
        <WearButton key={keyword} label={keyword} onPress={() => { props.onSearch(keyword) }} style={{ marginVertical: 2 }} />
      ))}
    </View>
  )
})
