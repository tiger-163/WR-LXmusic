import { forwardRef, useImperativeHandle, useRef } from 'react'
import { View, useWindowDimensions } from 'react-native'

import Modal, { type ModalType } from './Modal'
import { useKeyboard } from '@/utils/hooks'
import { useStatusbarHeight } from '@/store/common/hook'
import TimeText from '@/components/wear/TimeText'
import { WearPageHeader, WearSwipeBack } from '@/components/wear/WearScaffold'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'

export interface PopupProps {
  onHide?: () => void
  keyHide?: boolean
  bgHide?: boolean
  closeBtn?: boolean
  position?: 'top' | 'left' | 'right' | 'bottom' | 'center'
  title?: string
  children: React.ReactNode
}

export interface PopupType {
  setVisible: (visible: boolean) => void
}

// husk 定制：Wear 不使用手机式底部上拉抽屉（BottomSheet）或窄浮窗，统一为官方全屏页面面板，
// 顶部 TimeText + 标题 + 返回圆钮，支持返回键与右滑关闭。
export default forwardRef<PopupType, PopupProps>(({
  onHide = () => {},
  keyHide = true,
  title = '',
  children,
}: PopupProps, ref) => {
  const { keyboardShown, keyboardHeight } = useKeyboard()
  const statusBarHeight = useStatusbarHeight()
  const { width: screenW } = useWindowDimensions()
  const modalRef = useRef<ModalType>(null)

  useImperativeHandle(ref, () => ({
    setVisible(visible: boolean) {
      modalRef.current?.setVisible(visible)
    },
  }))

  const handleClose = () => {
    modalRef.current?.setVisible(false)
  }

  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)

  return (
    <Modal onHide={onHide} keyHide={keyHide} bgHide={false} bgColor={WEAR_COLORS.background} statusBarPadding={false} ref={modalRef}>
      <View style={{ flex: 1, backgroundColor: WEAR_COLORS.background }} onStartShouldSetResponder={() => true}>
        <WearSwipeBack onBack={handleClose} enabled={keyHide} style={{ backgroundColor: WEAR_COLORS.background }}>
          <View style={{ alignItems: 'center', marginTop: 6, marginBottom: 2 }}>
            <TimeText />
          </View>
          <WearPageHeader onBack={handleClose} title={title || undefined} />
          <View style={{
            flex: 1,
            paddingHorizontal: padH,
            paddingBottom: (keyboardShown ? keyboardHeight : 0) + 8,
          }}>
            {children}
          </View>
        </WearSwipeBack>
      </View>
    </Modal>
  )
})
