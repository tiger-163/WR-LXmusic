import WearText from '@/components/wear/WearText'
import { WEAR_COLORS } from '@/config/wearM3'
import { useI18n } from '@/lang'

export default ({ musicInfo, isMove }: {
  musicInfo: LX.Music.MusicInfo
  isMove: boolean
}) => {
  const t = useI18n()
  return (
    <WearText variant="labelMedium" color={WEAR_COLORS.onSurface} numberOfLines={2} style={{ textAlign: 'center', marginBottom: 10 }}>
      {`${t(isMove ? 'list_add_title_first_move' : 'list_add_title_first_add')} ${musicInfo.name} ${t('list_add_title_last')}`}
    </WearText>
  )
}
