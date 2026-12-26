import { forwardRef, useImperativeHandle, useRef } from 'react'
import { View, ScrollView } from 'react-native'
import Dialog, { type DialogType } from './Dialog'
import { createStyle } from '@/utils/tools'
import { useI18n } from '@/lang/index'
import Text from './Text'
import WearButton from '@/components/wear/WearButton'
import { WEAR_COLORS, WEAR_SHAPE } from '@/config/wearM3'

export interface ConfirmAlertProps {
  onCancel?: () => void
  onHide?: () => void
  onConfirm?: () => void
  keyHide?: boolean
  bgHide?: boolean
  closeBtn?: boolean
  title?: string
  text?: string
  cancelText?: string
  confirmText?: string
  showConfirm?: boolean
  disabledConfirm?: boolean
  reverseBtn?: boolean
  children?: React.ReactNode | React.ReactNode[]
}

export interface ConfirmAlertType {
  setVisible: (visible: boolean) => void
}

// husk 定制：官方 Wear Alert Dialog —— 全屏黑底、标题与正文居中（长文左对齐），底部双按钮。
export default forwardRef<ConfirmAlertType, ConfirmAlertProps>(({
  onHide,
  onCancel,
  onConfirm = () => {},
  keyHide,
  title = '',
  text = '',
  cancelText = '',
  confirmText = '',
  showConfirm = true,
  disabledConfirm = false,
  children,
  reverseBtn = false,
}: ConfirmAlertProps, ref) => {
  const t = useI18n()
  const dialogRef = useRef<DialogType>(null)

  useImperativeHandle(ref, () => ({
    setVisible(visible: boolean) {
      dialogRef.current?.setVisible(visible)
    },
  }))

  const handleCancel = () => {
    onCancel?.()
    dialogRef.current?.setVisible(false)
  }

  return (
    <Dialog onHide={onHide} keyHide={keyHide} bgHide={false} closeBtn={false} title={title} ref={dialogRef}>
      <View style={styles.body}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps={'always'}>
          {children
            ? <View onStartShouldSetResponder={() => true}>{children}</View>
            : (
                <Text style={{ fontSize: 14, lineHeight: 20, textAlign: text.length > 40 ? 'left' : 'center' }} color={WEAR_COLORS.onSurfaceVariant}>
                  {text}
                </Text>
              )}
        </ScrollView>
      </View>
      <View style={[styles.btns, reverseBtn ? { flexDirection: 'row-reverse' } : null]}>
        <WearButton
          label={cancelText || t('cancel')}
          centered
          variant="default"
          minHeight={48}
          onPress={handleCancel}
          style={{ flex: 1, paddingHorizontal: 8 }}
          textColor={WEAR_COLORS.onSurface}
        />
        {showConfirm
          ? (
              <WearButton
                label={confirmText || t('confirm')}
                centered
                variant="primary"
                disabled={disabledConfirm}
                minHeight={48}
                onPress={onConfirm}
                style={{ flex: 1, paddingHorizontal: 8, borderRadius: WEAR_SHAPE.large }}
              />
            )
          : null}
      </View>
    </Dialog>
  )
})

const styles = createStyle({
  body: {
    flexShrink: 1,
    marginTop: 6,
    marginBottom: 18,
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollContent: {
    paddingHorizontal: 6,
  },
  btns: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingBottom: 4,
  },
})
