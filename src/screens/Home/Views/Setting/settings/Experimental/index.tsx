import { memo } from 'react'
import { View } from 'react-native'

import Section from '../../components/Section'
import EnableMusicExport from '../Basic/EnableMusicExport'
import BackupSource from '../Basic/BackupSource'
import AudioDurationCheck from '../Basic/AudioDurationCheck'
import IsBufferBoost from '../Player/IsBufferBoost'
import Text from '@/components/common/Text'
import { createStyle } from '@/utils/tools'
import { useI18n } from '@/lang'
import { useTheme } from '@/store/theme/hook'

// husk 定制：实验性功能分类，集中放置下载、竞速换源、音源异常检测等定制开关
export default memo(() => {
  const t = useI18n()
  const theme = useTheme()

  return (
    <Section title={t('setting_experimental')}>
      <View style={styles.tip}>
        <Text size={12} color={theme['c-600']}>{t('setting_experimental_tip')}</Text>
      </View>
      <EnableMusicExport />
      <IsBufferBoost />
      <AudioDurationCheck />
      <BackupSource />
    </Section>
  )
})

const styles = createStyle({
  tip: {
    marginTop: 2,
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 165, 0, 0.12)',
  },
})
