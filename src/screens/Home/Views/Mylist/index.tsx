import { useEffect, useRef, useState } from 'react'
import { StyleSheet } from 'react-native'
import settingState from '@/store/setting/state'
import MusicList from './MusicList'
import MyList from './MyList'
import { useTheme } from '@/store/theme/hook'
import DrawerLayoutFixed, { type DrawerLayoutFixedType } from '@/components/common/DrawerLayoutFixed'
import { View } from 'react-native'
import { useHorizontalMode } from '@/utils/hooks'
import WearCompactButton from '@/components/wear/WearCompactButton'
import { COMPONENT_IDS } from '@/config/constant'
import { scaleSizeW } from '@/utils/pixelRatio'
import type { InitState as CommonState } from '@/store/common/state'

const MAX_WIDTH = scaleSizeW(400)

export default () => {
  const drawer = useRef<DrawerLayoutFixedType>(null)
  const theme = useTheme()
  // const [width, setWidth] = useState(0)

  useEffect(() => {
    const handleFixDrawer = (id: CommonState['navActiveId']) => {
      if (id == 'nav_love') drawer.current?.fixWidth()
    }
    const changeVisible = (visible: boolean) => {
      if (visible) {
        requestAnimationFrame(() => {
          drawer.current?.openDrawer()
        })
      } else {
        drawer.current?.closeDrawer()
      }
    }

    // setWidth(getWindowSise().width * 0.82)

    global.state_event.on('navActiveIdUpdated', handleFixDrawer)
    global.app_event.on('changeLoveListVisible', changeVisible)

    // 就放旋转屏幕后的宽度没有更新的问题
    // const changeEvent = onDimensionChange(({ window }) => {
    //   setWidth(window.width * 0.82)
    //   drawer.current?.setNativeProps({
    //     width: window.width,
    //   })
    // })

    return () => {
      global.state_event.off('navActiveIdUpdated', handleFixDrawer)
      global.app_event.off('changeLoveListVisible', changeVisible)
    // changeEvent.remove()
    }
  }, [])

  const isHorizontal = useHorizontalMode()
  const [showLists, setShowLists] = useState(false)

  useEffect(() => {
    if (isHorizontal) return
    const changeVisible = (visible: boolean) => {
      setShowLists(visible)
    }
    global.app_event.on('changeLoveListVisible', changeVisible)
    return () => { global.app_event.off('changeLoveListVisible', changeVisible) }
  }, [isHorizontal])

  if (!isHorizontal) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <MusicList />
        {showLists ? (
          <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: '#000' }}>
            <View style={{ paddingHorizontal: 14, paddingTop: 4, paddingBottom: 2, flexDirection: 'row', alignItems: 'center' }}>
              <WearCompactButton icon="chevron-left" label={global.i18n.t('back')} onPress={() => setShowLists(false)} />
            </View>
            <MyList />
          </View>
        ) : null}
      </View>
    )
  }

  const navigationView = () => <MyList />
  // console.log('render drawer content')

  return (
    <DrawerLayoutFixed
      ref={drawer}
      visibleNavNames={[COMPONENT_IDS.home]}
      // drawerWidth={width}
      widthPercentage={0.82}
      widthPercentageMax={MAX_WIDTH}
      drawerPosition={settingState.setting['common.drawerLayoutPosition']}
      renderNavigationView={navigationView}
      drawerBackgroundColor={theme['c-content-background']}
      style={{ elevation: 1 }}
    >
      <MusicList />
    </DrawerLayoutFixed>
  )
}
