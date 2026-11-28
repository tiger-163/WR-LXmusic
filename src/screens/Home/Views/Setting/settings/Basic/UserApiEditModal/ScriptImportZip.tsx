import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import ChoosePath, { type ChoosePathType } from '@/components/common/ChoosePath'
import { handleImportZip } from './action'

/**
 * husk 定制：选择 zip 压缩包并批量导入其中的音源脚本
 */
export interface ScriptImportZipType {
  import: () => void
}

export default forwardRef<ScriptImportZipType, {}>((props, ref) => {
  const [visible, setVisible] = useState(false)
  const choosePathRef = useRef<ChoosePathType>(null)

  const showPicker = () => {
    choosePathRef.current?.show({
      title: global.i18n.t('user_api_import_zip_desc'),
      dirOnly: false,
      filter: ['zip'],
    })
  }

  useImperativeHandle(ref, () => ({
    import() {
      if (visible) {
        showPicker()
      } else {
        setVisible(true)
        requestAnimationFrame(showPicker)
      }
    },
  }))

  const onConfirmPath = (path: string) => {
    handleImportZip(path)
  }

  return (
    visible
      ? <ChoosePath ref={choosePathRef} onConfirm={onConfirmPath} />
      : null
  )
})
