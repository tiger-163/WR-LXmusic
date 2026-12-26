import { memo } from 'react'
import { View } from 'react-native'
import { createStyle } from '@/utils/tools'
import WearText from '@/components/wear/WearText'
import { WEAR_COLORS } from '@/config/wearM3'

export default memo(({ title, children }: {
  title: string
  children: React.ReactNode | React.ReactNode[]
}) => {
  return (
    <View style={styles.container}>
      <WearText variant="titleSmall" color={WEAR_COLORS.onSurfaceVariant} style={styles.title}>{title}</WearText>
      {children}
    </View>
  )
})

const styles = createStyle({
  container: {
    paddingLeft: 0,
    marginBottom: 14,
  },
  title: {
    marginLeft: 8,
    marginBottom: 6,
  },
})
