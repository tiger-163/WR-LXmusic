import { useState } from 'react'
import { ScrollView, View } from 'react-native'

import WearButton from '@/components/wear/WearButton'
import { useMyList } from '@/store/list/hook'
import ListItem from './ListItem'
import CreateUserList from './CreateUserList'
import { useI18n } from '@/lang'

const EditListItem = () => {
  const [isEdit, setEdit] = useState(false)
  const t = useI18n()

  return (
    <View style={{ width: '100%' }}>
      {isEdit
        ? (
            <View style={{ paddingVertical: 4 }}>
              <CreateUserList isEdit={isEdit} onHide={() => { setEdit(false) }} />
            </View>
          )
        : <WearButton label={t('list_create')} onPress={() => { setEdit(true) }} style={{ marginVertical: 2 }} />}
    </View>
  )
}

export default ({ musicInfo, onPress }: {
  musicInfo: LX.Music.MusicInfo
  onPress: (listInfo: LX.List.MyListInfo) => void
}) => {
  const allList = useMyList()

  return (
    <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
      <View style={{ width: '100%' }} onStartShouldSetResponder={() => true}>
        {allList.map(info => <ListItem key={info.id} listInfo={info} musicInfo={musicInfo} onPress={onPress} width={'100%'} />)}
        <EditListItem />
      </View>
    </ScrollView>
  )
}
