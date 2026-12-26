import { View } from 'react-native'

import Button from '@/components/common/Button'
import { type TagInfoItem } from '@/store/songlist/state'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'
import Text from '@/components/common/Text'
import { useWearM3Tokens } from '@/utils/wearM3'

export interface TagGroupProps {
  name: string
  list: TagInfoItem[]
  onTagChange: (name: string, id: string) => void
  activeId: string
}

export default ({ name, list, onTagChange, activeId }: TagGroupProps) => {
  const theme = useTheme()
  const wear = useWearM3Tokens()
  const tagButton = { ...styles.tagButton, borderRadius: 26, marginRight: 8, marginBottom: 8, minHeight: 40, justifyContent: 'center' as const, paddingLeft: 4, paddingRight: 4 }
  return (
    <View>
      {
        name
          ? <Text style={{ ...styles.tagTypeTitle, fontSize: 14, lineHeight: 18 }} color={'#CAC4D0'}>{name}</Text>
          : null
      }
      <View style={styles.tagTypeList}>
        {list.map(item => (
          activeId == item.id
            ? (
                <View style={{ ...tagButton, backgroundColor: '#4D3D76' }} key={item.id}>
                  <Text style={styles.tagButtonText} color={'#F6EDFF'}>{item.name}</Text>
                </View>
              )
            : (
                <Button
                  style={{ ...tagButton, backgroundColor: theme['c-button-background'] }}
                  key={item.id}
                  onPress={() => { onTagChange(item.name, item.id) }}
                >
                  <Text style={styles.tagButtonText} color={'#F6EDFF'} >{item.name}</Text>
                </Button>
              )

        ))}
      </View>
    </View>
  )
}

const styles = createStyle({
  tagTypeTitle: {
    marginTop: 15,
    marginBottom: 10,
  },
  tagTypeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagButton: {
    // marginRight: 10,
    borderRadius: 4,
    marginRight: 10,
    marginBottom: 10,
  },
  tagButtonText: {
    fontSize: 13,
    lineHeight: 18,
    paddingLeft: 12,
    paddingRight: 12,
    paddingTop: 4,
    paddingBottom: 4,
  },
})
