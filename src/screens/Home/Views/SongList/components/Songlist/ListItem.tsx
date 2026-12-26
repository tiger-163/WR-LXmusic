import { memo } from 'react'
import { View, TouchableOpacity } from 'react-native'
import { type ListInfoItem } from '@/store/songlist/state'
import WearText from '@/components/wear/WearText'
import { NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import Image from '@/components/common/Image'
import { WEAR_COLORS, WEAR_SHAPE } from '@/config/wearM3'

/** 官方 Wear 歌单列表行：SurfaceContainer 容器、26dp 圆角、52dp 圆角封面 + 15sp 标题 */
export default memo(({ item, index, showSource, onPress }: {
  item: ListInfoItem
  index: number
  showSource: boolean
  width: number
  onPress: (item: ListInfoItem, index: number) => void
}) => {
  const handlePress = () => { onPress(item, index) }
  if (!item.source) return null

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={handlePress}
      style={{
        width: '100%',
        minHeight: 72,
        borderRadius: WEAR_SHAPE.large,
        backgroundColor: WEAR_COLORS.surfaceContainer,
        marginVertical: 2,
        padding: 8,
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <View style={{ width: 52, height: 52, borderRadius: 18, overflow: 'hidden', backgroundColor: WEAR_COLORS.surfaceContainerHigh, flexShrink: 0 }}>
        <Image url={item.img} nativeID={`${NAV_SHEAR_NATIVE_IDS.songlistDetail_pic}_from_${item.id}`} style={{ width: 52, height: 52, borderRadius: 18 }} />
        {showSource
          ? (
              <View style={{ position: 'absolute', top: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 3, paddingVertical: 1, borderBottomLeftRadius: 8 }}>
                <WearText variant="bodyExtraSmall" color={WEAR_COLORS.onSurface}>{item.source}</WearText>
              </View>
            )
          : null}
      </View>
      <View style={{ flex: 1, minWidth: 0, marginLeft: 10, justifyContent: 'center' }}>
        <WearText variant="labelMedium" color={WEAR_COLORS.onSurface} numberOfLines={2}>{item.name}</WearText>
        {item.author
          ? <WearText variant="bodySmall" color={WEAR_COLORS.onSurfaceVariant} numberOfLines={1} style={{ marginTop: 2 }}>{item.author}</WearText>
          : null}
      </View>
    </TouchableOpacity>
  )
})
