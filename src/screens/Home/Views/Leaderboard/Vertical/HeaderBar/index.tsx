import { forwardRef, useImperativeHandle, useRef } from 'react'
import { View } from 'react-native'

// import { useGetter, useDispatch } from '@/store'
// import Tag from './Tag'
// import OpenList from './OpenList'
import { createStyle } from '@/utils/tools'
// import { BorderWidths } from '@/theme'
import SourceSelector, {
  type SourceSelectorType,
} from './SourceSelector'
import { useTheme } from '@/store/theme/hook'
// import { BorderWidths } from '@/theme'
import { useWearM3Tokens } from '@/utils/wearM3'
import ActiveListName, { type ActiveListNameType } from './ActiveListName'
import { BorderWidths } from '@/theme'

export interface HeaderBarProps {
  onShowBound: () => void
  onSourceChange: (source: LX.OnlineSource) => void
}

export interface HeaderBarType {
  setBound: (source: LX.OnlineSource, id: string, name: string) => void
}


export default forwardRef<HeaderBarType, HeaderBarProps>(({ onShowBound, onSourceChange }, ref) => {
  const activeListNameRef = useRef<ActiveListNameType>(null)
  const sourceSelectorRef = useRef<SourceSelectorType>(null)
  const theme = useTheme()
  const wear = useWearM3Tokens()

  useImperativeHandle(ref, () => ({
    setBound(source, id, name) {
      sourceSelectorRef.current?.setSource(source)
      activeListNameRef.current?.setBound(id, name)
    },
  }), [])


  return (
    <View style={{
      ...styles.currentList,
      borderBottomColor: theme['c-border-background'],
      ...{
        height: wear.touchTarget + 10,
        borderBottomWidth: 0,
        backgroundColor: 'transparent',
        paddingHorizontal: Math.round(wear.width * 0.052),
        marginHorizontal: 0,
        marginTop: 2,
        marginBottom: 4,
        alignItems: 'center',
      },
    }}>
      <SourceSelector ref={sourceSelectorRef} onSourceChange={onSourceChange} />
      <View style={{ flex: 1, minWidth: 0, marginLeft: 6, height: 40, borderRadius: 26, backgroundColor: '#332E3C', justifyContent: 'center' }}>
        <ActiveListName ref={activeListNameRef} onShowBound={onShowBound} />
      </View>
    </View>
  )
})

const styles = createStyle({
  currentList: {
    flexDirection: 'row',
    height: 38,
    zIndex: 2,
    // paddingRight: 10,
    borderBottomWidth: BorderWidths.normal,
  },
  selector: {
    width: 86,
  },
})
