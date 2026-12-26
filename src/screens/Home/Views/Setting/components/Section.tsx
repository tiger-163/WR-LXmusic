import { View } from 'react-native'
import { createStyle } from '@/utils/tools'
import WearListHeader from '@/components/wear/WearListHeader'
import { WEAR_SIZE } from '@/config/wearM3'

interface Props {
  title: string
  children: React.ReactNode | React.ReactNode[]
}

// husk 定制：官方 Wear ListHeader（纯文字分节标题，非手机卡片容器）+ 4dp 同组间距列表。
export default ({ title, children }: Props) => {
  return (
    <View style={styles.container}>
      <WearListHeader title={title} marginLeft={8} />
      <View style={{ marginTop: 4 - WEAR_SIZE.gapSameGroup / 2 }}>
        {children}
      </View>
    </View>
  )
}

const styles = createStyle({
  container: {
    backgroundColor: 'transparent',
    marginBottom: WEAR_SIZE.gapGroup,
  },
})
