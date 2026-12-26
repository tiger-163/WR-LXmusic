import { useImperativeHandle, forwardRef, useRef } from 'react'
import { View, useWindowDimensions } from 'react-native'

import Modal, { type ModalType } from './Modal'
import { useKeyboard } from '@/utils/hooks'
import WearText from '@/components/wear/WearText'
import TimeText from '@/components/wear/TimeText'
import { WearPageHeader, WearSwipeBack } from '@/components/wear/WearScaffold'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'

export interface DialogProps {
  onHide?: () => void
  keyHide?: boolean
  bgHide?: boolean
  closeBtn?: boolean
  title?: string
  children: React.ReactNode | React.ReactNode[]
  height?: number | `${number}%`
}

export interface DialogType {
  setVisible: (visible: boolean) => void
}

// husk 定制：官方 Wear 全屏 Dialog（纯黑不透明整屏覆盖，非手机居中浮窗卡片）。
// 支持右滑关闭、返回键关闭、取消按钮关闭。
export default forwardRef<DialogType, DialogProps>(({
  onHide,
  keyHide = true,
  title = '',
  closeBtn = false,
  children,
  height,
}: DialogProps, ref) => {
  const { keyboardShown, keyboardHeight } = useKeyboard()
  const modalRef = useRef<ModalType>(null)
  const { width: screenW } = useWindowDimensions()

  useImperativeHandle(ref, () => ({
    setVisible(visible: boolean) {
      modalRef.current?.setVisible(visible)
    },
  }))

  const handleClose = () => {
    if (keyHide) modalRef.current?.setVisible(false)
  }

  const padH = Math.round(screenW * WEAR_SIZE.screenMarginPct)

  return (
    <Modal onHide={onHide} keyHide={keyHide} bgHide={false} bgColor={WEAR_COLORS.background} statusBarPadding={false} ref={modalRef}>
      <View style={{ flex: 1, backgroundColor: WEAR_COLORS.background }} onStartShouldSetResponder={() => true}>
        <WearSwipeBack onBack={handleClose} enabled={keyHide} style={{ backgroundColor: WEAR_COLORS.background }}>
          <View style={{ paddingTop: 6, alignItems: 'center' }}>
            <TimeText />
          </View>
          {closeBtn
            ? <WearPageHeader onBack={handleClose} />
            : null}
          {title
            ? (
                <View style={{ paddingHorizontal: padH + 6, paddingVertical: 10, alignItems: 'center' }}>
                  <WearText variant="titleMedium" color={WEAR_COLORS.onSurface} numberOfLines={2} style={{ textAlign: 'center' }}>{title}</WearText>
                </View>
              )
            : null}
          <View style={{
            flex: 1,
            height,
            justifyContent: 'center',
            paddingHorizontal: padH,
            paddingBottom: (keyboardShown ? keyboardHeight : 0) + 12,
          }}>
            {children}
          </View>
        </WearSwipeBack>
      </View>
    </Modal>
  )
})
