import { View } from 'react-native'
import SizeView from './SizeView'

interface Props {
  children: React.ReactNode
}

// 官方 Wear Material 3 默认深色 OLED 画布：纯黑背景、无背景图，页面内边距由各列表/组件按 5.2% 规范自行控制。
export default ({ children }: Props) => {
  return (
    <>
      <SizeView />
      <View style={{ flex: 1, overflow: 'hidden', backgroundColor: '#000000' }}>
        <View style={{ flex: 1, flexDirection: 'column', backgroundColor: '#000000' }}>
          {children}
        </View>
      </View>
    </>
  )
}
