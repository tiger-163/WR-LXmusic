import { forwardRef, memo, useEffect, useImperativeHandle, useState } from 'react'
import { View } from 'react-native'
import { AnimatedText } from '@/components/common/Text'
import WearText from '@/components/wear/WearText'
import ButtonBar from './ActionBar'
import { useNavigationComponentDidAppear } from '@/navigation'
import { NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import Image from '@/components/common/Image'
import { useListInfo } from './state'
import { useAnimateOnecNumber } from '@/utils/hooks/useAnimateNumber'
import { WEAR_COLORS, WEAR_SHAPE } from '@/config/wearM3'

const IMAGE_WIDTH = 56

const CountText = memo(({ count }: { count: string }) => {
  const [animFade] = useAnimateOnecNumber(0, 1, 250, false)
  const [animTranslateY] = useAnimateOnecNumber(10, 0, 250, false)
  return (
    <AnimatedText
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: '100%',
        fontSize: 10,
        lineHeight: 12,
        paddingHorizontal: 2,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        color: '#fff',
        textAlign: 'center',
        opacity: animFade,
        transform: [{ translateY: animTranslateY }],
      }}
      numberOfLines={1}
    >{count}</AnimatedText>
  )
}, () => true)

const Pic = ({ componentId, playCount, imgUrl }: {
  componentId: string
  playCount: string
  imgUrl?: string
}) => {
  const [pic, setPic] = useState(imgUrl)
  const [animated, setAnimated] = useState(false)
  const info = useListInfo()
  useEffect(() => {
    if (animated) setPic(imgUrl)
  }, [imgUrl, animated])
  useNavigationComponentDidAppear(componentId, () => { setAnimated(true) })

  return (
    <View style={{ width: IMAGE_WIDTH, height: IMAGE_WIDTH, borderRadius: 18, overflow: 'hidden', backgroundColor: WEAR_COLORS.surfaceContainerHigh, flexShrink: 0 }}>
      <Image nativeID={`${NAV_SHEAR_NATIVE_IDS.songlistDetail_pic}_to_${info.id}`} url={pic} style={{ flex: 1, borderRadius: 18 }} />
      {playCount && animated ? <CountText count={playCount} /> : null}
    </View>
  )
}

export interface HeaderProps {
  componentId: string
}
export interface HeaderType {
  setInfo: (info: DetailInfo) => void
}
export interface DetailInfo {
  name: string
  desc: string
  playCount: string
  imgUrl?: string
}

export default forwardRef<HeaderType, HeaderProps>(({ componentId }, ref) => {
  const info = useListInfo()
  const [detailInfo, setDetailInfo] = useState<DetailInfo>({ name: info.name || '', desc: '', playCount: '', imgUrl: info.img })

  useImperativeHandle(ref, () => ({
    setInfo(info) { setDetailInfo(info) },
  }), [])

  return (
    <View style={{ flexDirection: 'column', marginHorizontal: 0, marginTop: 4, marginBottom: 8, padding: 10, borderRadius: WEAR_SHAPE.large, backgroundColor: WEAR_COLORS.surfaceContainer }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Pic componentId={componentId} playCount={detailInfo.playCount} imgUrl={detailInfo.imgUrl} />
        <View style={{ flex: 1, minWidth: 0, marginLeft: 10 }} nativeID={NAV_SHEAR_NATIVE_IDS.songlistDetail_title}>
          <WearText variant="titleMedium" color={WEAR_COLORS.onSurface} numberOfLines={2}>{detailInfo.name || info.name || ''}</WearText>
          {detailInfo.desc
            ? <WearText variant="bodySmall" color={WEAR_COLORS.onSurfaceVariant} numberOfLines={2} style={{ marginTop: 3 }}>{detailInfo.desc}</WearText>
            : null}
        </View>
      </View>
      <ButtonBar />
    </View>
  )
})
