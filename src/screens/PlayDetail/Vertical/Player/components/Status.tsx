// import { useLrcPlay } from '@/plugins/lyric'
import { View } from 'react-native'
import { useStatusText } from '@/store/player/hook'
import { createStyle } from '@/utils/tools'
import Text from '@/components/common/Text'
import MarqueeText from '@/components/common/MarqueeText'


export default () => {
  // const { text } = useLrcPlay()
  const statusText = useStatusText()
  // console.log('render status')

  // const status = playerStatus.isPlay ? text : playerStatus.statusText

  // husk 定制：两行显示——第一行提示语，第二行音源与获取状态（显示不全时左右滚动）
  const [title, detail] = statusText.split('\n')

  return (
    <View>
      <Text style={styles.text} numberOfLines={1} size={13}>{title}</Text>
      {detail ? <MarqueeText text={detail} size={13} /> : null}
    </View>
  )
}

const styles = createStyle({
  text: {
    textAlign: 'center',
  },
})
