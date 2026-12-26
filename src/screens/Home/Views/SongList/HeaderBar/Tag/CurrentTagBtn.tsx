import WearCompactButton from '@/components/wear/WearCompactButton'
import { useI18n } from '@/lang'
import { forwardRef, useImperativeHandle, useState } from 'react'

export interface CurrentTagBtnProps {
  onShowList: () => void
}
export interface CurrentTagBtnType {
  setCurrentTagInfo: (name: string) => void
}

export default forwardRef<CurrentTagBtnType, CurrentTagBtnProps>(({ onShowList }, ref) => {
  const t = useI18n()
  const [name, setName] = useState('')

  useImperativeHandle(ref, () => ({
    setCurrentTagInfo(name) {
      setName(name || t('songlist_tag_default'))
    },
  }), [t])

  return <WearCompactButton label={name || t('songlist_tag_default')} onPress={onShowList} />
})
