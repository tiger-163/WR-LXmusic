import { useEffect, useRef } from 'react'
import { View } from 'react-native'

import MusicList, { type MusicListType } from './MusicList'
import PageContent from '@/components/PageContent'
import StatusBar from '@/components/common/StatusBar'
import { setComponentId } from '@/core/common'
import { COMPONENT_IDS } from '@/config/constant'
import { type ListInfoItem } from '@/store/songlist/state'
import PlayerBar from '@/components/player/PlayerBar'
import { ListInfoContext } from './state'
import { WearPageHeader, WearSwipeBack } from '@/components/wear'
import { pop } from '@/navigation'
import commonState from '@/store/common/state'


export default ({ componentId, info }: { componentId: string, info: ListInfoItem }) => {
  const musicListRef = useRef<MusicListType>(null)
  const isUnmountedRef = useRef(false)

  useEffect(() => {
    setComponentId(COMPONENT_IDS.songlistDetail, componentId)

    isUnmountedRef.current = false

    musicListRef.current?.loadList(info.source, info.id)


    return () => {
      isUnmountedRef.current = true
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])


  return (
    <PageContent>
      <StatusBar />
      <WearSwipeBack onBack={() => { void pop(commonState.componentIds.songlistDetail || componentId) }} style={{ flex: 1 }}>
        <WearPageHeader onBack={() => { void pop(commonState.componentIds.songlistDetail || componentId) }} title={info.name || undefined} />
        <View style={{ flex: 1 }}>
          <ListInfoContext.Provider value={info}>
            <MusicList ref={musicListRef} componentId={componentId} />
          </ListInfoContext.Provider>
        </View>
      </WearSwipeBack>
      <PlayerBar />
    </PageContent>
  )
}

// const styles = createStyle({
//   container: {
//     width: '100%',
//     flex: 1,
//     flexDirection: 'row',
//     borderTopWidth: BorderWidths.normal,
//   },
//   content: {
//     flex: 1,
//   },
// })
