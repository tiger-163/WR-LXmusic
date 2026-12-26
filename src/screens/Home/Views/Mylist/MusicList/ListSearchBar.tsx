import { useState, useRef, forwardRef, useImperativeHandle } from 'react'
import { View } from 'react-native'
import Input, { type InputType } from '@/components/common/Input'
import WearCompactButton from '@/components/wear/WearCompactButton'
import { useI18n } from '@/lang'

type SearchInputType = InputType

export interface ListSearchBarProps {
  onSearch: (keywork: string) => void
  onExitSearch: () => void
}
export interface ListSearchBarType {
  show: () => void
  hide: () => void
}

export default forwardRef<ListSearchBarType, ListSearchBarProps>(({ onSearch, onExitSearch }, ref) => {
  const t = useI18n()
  const [visible, setVisible] = useState(false)
  const [text, setText] = useState('')
  const inputRef = useRef<SearchInputType>(null)

  useImperativeHandle(ref, () => ({
    show() {
      setVisible(true)
      setTimeout(() => { inputRef.current?.focus() }, 80)
    },
    hide() {
      setVisible(false)
      setText('')
    },
  }))

  if (!visible) return null

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 12, marginTop: 4 }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Input
          ref={inputRef}
          onChangeText={(v) => { setText(v); onSearch(v.trim()) }}
          value={text}
          placeholder={t('search_input_placeholder')}
          clearBtn
          onClearText={() => { setText(''); onSearch('') }}
        />
      </View>
      <View style={{ marginLeft: 6 }}>
        <WearCompactButton label={t('list_select_cancel')} onPress={() => { setVisible(false); setText(''); onExitSearch() }} />
      </View>
    </View>
  )
})
