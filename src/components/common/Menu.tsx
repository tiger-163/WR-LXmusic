import { useImperativeHandle, forwardRef, useRef, useState, type Ref } from 'react'
import { View, ScrollView, useWindowDimensions } from 'react-native'

import Modal, { type ModalType } from './Modal'

import { useI18n } from '@/lang'
import WearButton from '@/components/wear/WearButton'
import TimeText from '@/components/wear/TimeText'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'

export interface Position { w: number, h: number, x: number, y: number, menuWidth?: number, menuHeight?: number }
export interface MenuSize { width?: number, height?: number }
export type Menus = Readonly<Array<{ action: string, label: string, disabled?: boolean }>>

interface Props<M extends Menus = Menus> {
  menus: Readonly<M>
  onPress?: (menu: M[number]) => void
  onHide: () => void
  width?: number
  height?: number
  fontSize?: number
  center?: boolean
  activeId?: M[number]['action'] | null
}

// husk 定制：菜单改为官方 Wear 操作列表覆盖层（全屏黑底 + 26dp 圆角 Button 列表，4dp 间距），
// 而非手机式贴边小浮层菜单。
const Menu = <M extends Menus>({ menus, onPress = () => {}, onHide, activeId, center = true }: Props<M>) => {
  const t = useI18n()
  const { width: screenW } = useWindowDimensions()
  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)

  const menuPress = (menu: Menus[number]) => {
    onPress(menu as M[number])
    onHide()
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', backgroundColor: WEAR_COLORS.background }}>
      <View style={{ alignItems: 'center', marginBottom: 12, marginTop: 8 }}>
        <TimeText />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: padH,
          paddingBottom: 12,
          flexGrow: 1,
          justifyContent: 'center',
        }}
      >
        <View onStartShouldSetResponder={() => true}>
          {menus.map(menu => (
            <View key={menu.action} style={{ marginBottom: WEAR_SIZE.gapSameGroup }}>
              <WearButton
                label={menu.label}
                centered={center}
                variant={menu.action == activeId ? 'tonal' : 'default'}
                disabled={menu.disabled}
                onPress={() => { menuPress(menu) }}
              />
            </View>
          ))}
          <View style={{ marginTop: 8 }}>
            <WearButton label={t('cancel')} centered variant="default" onPress={onHide} minHeight={44} />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export interface MenuProps<M extends Menus = Menus> {
  menus: M
  onPress: (menu: M[number]) => void
  onHide?: () => void
  width?: number
  height?: number
  fontSize?: number
  center?: boolean
  activeId?: M[number]['action'] | null
}

export interface MenuType {
  show: (position: Position, menuSize?: MenuSize) => void
  hide: () => void
}

const Component = <M extends Menus>({ menus, activeId, onHide, onPress, center }: MenuProps<M>, ref: Ref<MenuType>) => {
  const modalRef = useRef<ModalType>(null)
  const [, setPosition] = useState<Position>({ w: 0, h: 0, x: 0, y: 0 })
  const hide = () => {
    modalRef.current?.setVisible(false)
  }
  useImperativeHandle(ref, () => ({
    show(newPosition) {
      setPosition(newPosition)
      modalRef.current?.setVisible(true)
    },
    hide() {
      hide()
    },
  }))

  return (
    <Modal onHide={onHide} bgHide={false} bgColor={WEAR_COLORS.background} keyHide={true} ref={modalRef}>
      <Menu menus={menus} activeId={activeId} onPress={onPress} onHide={hide} center={center} />
    </Modal>
  )
}

export default forwardRef(Component) as <M extends Menus>(p: MenuProps<M> & { ref?: Ref<MenuType> }) => JSX.Element | null
