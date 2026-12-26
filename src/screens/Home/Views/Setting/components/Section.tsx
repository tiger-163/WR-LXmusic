import { View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { useWearM3Tokens } from '@/utils/wearM3'


interface Props {
  title: string
  children: React.ReactNode | React.ReactNode[]
}

export default ({ title, children }: Props) => {
  const theme = useTheme()
  const wear = useWearM3Tokens()

  return (
    <View style={{
      ...styles.container,
      ...(wear.enabled ? {
        backgroundColor: theme['c-primary-background'],
        borderRadius: wear.cardRadius,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: wear.gap,
      } : null),
    }}>
      <Text style={{ ...styles.title, borderLeftColor: theme['c-primary'], ...(wear.enabled ? { borderLeftWidth: 0, paddingLeft: 0 } : null) }} size={16} >{title}</Text>
      <View>
        {children}
      </View>
    </View>
  )
}


const styles = createStyle({
  container: {
    // paddingLeft: 10,
    // backgroundColor: 'rgba(0,0,0,0.2)',
  },
  title: {
    borderLeftWidth: 5,
    paddingLeft: 12,
    marginBottom: 10,
    // lineHeight: 16,
  },
})
