import type { DimensionValue } from 'react-native'
import WearButton from '@/components/wear/WearButton'
import { useMusicExistsList } from '@/store/list/hook'
import { toast } from '@/utils/tools'

export default ({ listInfo, onPress, musicInfo, width }: {
  listInfo: LX.List.MyListInfo
  onPress: (listInfo: LX.List.MyListInfo) => void
  musicInfo: LX.Music.MusicInfo
  width: DimensionValue
}) => {
  const isExists = useMusicExistsList(listInfo, musicInfo)

  const handlePress = () => {
    if (isExists) {
      toast(global.i18n.t('list_add_tip_exists'))
      return
    }
    onPress(listInfo)
  }

  return (
    <WearButton
      label={listInfo.name}
      onPress={handlePress}
      style={{ width, marginVertical: 2, opacity: isExists ? 0.45 : 1 }}
    />
  )
}

export const styles = {
  listItem: { width: '100%' },
  button: { minHeight: 52, borderRadius: 26, justifyContent: 'center' },
}
