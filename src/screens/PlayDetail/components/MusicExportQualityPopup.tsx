import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { ScrollView, TouchableOpacity, View } from 'react-native'
import Popup, { type PopupType } from '@/components/common/Popup'
import Text from '@/components/common/Text'
import { useI18n } from '@/lang'
import { useTheme } from '@/store/theme/hook'
import playerState from '@/store/player/state'
import { createStyle } from '@/utils/tools'

export interface QualitySelectParams {
  musicInfos: LX.Music.MusicInfo[]
  onSelect: (quality?: LX.Quality) => void
}
export interface MusicExportQualityPopupType {
  show: (params?: QualitySelectParams) => void
}
export interface MusicExportQualityPopupProps {
  onSelect?: (quality?: LX.Quality) => void
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const qualityNameKey: Record<string, any> = {
  '128k': 'music_export_quality_normal',
  '320k': 'music_export_quality_hq',
  flac: 'music_export_quality_sq',
  flac24bit: 'music_export_quality_hires',
}

const Item = ({ label, onPress }: { label: string, onPress: () => void }) => {
  return (
    <TouchableOpacity
      style={{ ...styles.item, backgroundColor: '#332E3C', borderRadius: 26, minHeight: 52, justifyContent: 'center' }}
      activeOpacity={0.75}
      onPress={onPress}>
      <Text style={{ fontSize: 15, lineHeight: 20, textAlign: 'center' }} color={'#F6EDFF'}>{label}</Text>
    </TouchableOpacity>
  )
}

// husk 定制：下载前选择音质，居中卡片，仿桌面版样式（歌名/歌手 + 音质档位 + 大小）
export default forwardRef<MusicExportQualityPopupType, MusicExportQualityPopupProps>(({ onSelect }, ref) => {
  const [visible, setVisible] = useState(false)
  const [params, setParams] = useState<QualitySelectParams | null>(null)
  const popupRef = useRef<PopupType>(null)
  const visibleRef = useRef(false)
  const t = useI18n()
  const theme = useTheme()

  useImperativeHandle(ref, () => ({
    show(p?: QualitySelectParams) {
      let final = p
      if (!final) {
        const raw = playerState.playMusicInfo.musicInfo
        const mi = raw ? ('progress' in raw ? raw.metadata.musicInfo : raw) : null
        final = {
          musicInfos: mi ? [mi as LX.Music.MusicInfoOnline] : [],
          onSelect: onSelect ?? (() => {}),
        }
      }
      setParams(final)
      if (visibleRef.current) popupRef.current?.setVisible(true)
      else {
        visibleRef.current = true
        setVisible(true)
        requestAnimationFrame(() => { popupRef.current?.setVisible(true) })
      }
    },
  }))

  const musicInfos = params?.musicInfos ?? []
  const first = musicInfos[0]
  const online = first && first.source !== 'local' ? (first as LX.Music.MusicInfoOnline) : null
  const title = musicInfos.length > 1
    ? global.i18n.t('music_export_multi_count', { count: musicInfos.length })
    : (first?.name ?? global.i18n.t('music_export_no_music'))
  const singer = musicInfos.length > 1 ? '' : (first?.singer ?? '')

  // 音质列表：从第一首在线歌曲取，批量下载统一使用该音质集合
  const qualities: Array<{ type: LX.Quality, size: string | null }> = online
    ? (online.meta.qualitys ?? []).map(q => ({ type: q.type, size: q.size }))
    : []

  const handleHide = () => { visibleRef.current = false; setVisible(false) }
  const handleSelect = (quality?: LX.Quality) => {
    popupRef.current?.setVisible(false)
    params?.onSelect(quality)
  }
  const formatLabel = (type: LX.Quality, size: string | null) => {
    const name = t(qualityNameKey[type] ?? 'music_export_quality_unknown')
    const sizeText = size ? ` - ${size.replace(/m$/i, 'MB').replace(/kb?$/i, 'KB')}` : ''
    return `${name} ${type.toUpperCase()}${sizeText}`
  }

  return visible
    ? (
      <Popup
        ref={popupRef}
        title={t('music_export_quality_title')}
        position="center"
        onHide={handleHide}>
        <View style={styles.body}>
          <Text style={{ ...styles.name, fontSize: 16, lineHeight: 20 }} color={'#F6EDFF'} numberOfLines={2}>{title}</Text>
          {singer ? <Text style={{ ...styles.singer, fontSize: 13, lineHeight: 18 }} color={'#CAC4D0'} numberOfLines={2}>{singer}</Text> : null}
          <ScrollView style={styles.list}>
            <View onStartShouldSetResponder={() => true}>
              {
                qualities.length
                  ? qualities.map(q => (
                    <Item
                      key={q.type}
                      label={formatLabel(q.type, q.size)}
                      onPress={() => handleSelect(q.type)} />
                  ))
                  : <Item label={t('music_export_quality_default')} onPress={() => handleSelect()} />
              }
            </View>
          </ScrollView>
        </View>
      </Popup>
      )
    : null
})

const styles = createStyle({
  body: {
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 8,
  },
  name: {
    textAlign: 'center',
    marginBottom: 4,
  },
  singer: {
    textAlign: 'center',
    marginBottom: 12,
  },
  list: {
    maxHeight: 220,
  },
  item: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 6,
    marginBottom: 8,
    alignItems: 'center',
  },
})
