import { memo } from 'react'
import { View } from 'react-native'
import WearText from './WearText'
import { WEAR_COLORS, WEAR_SIZE } from '@/config/wearM3'

/** 官方 Wear ListHeader：纯文字分节标题（非卡片），高 48，TitleMedium */
export default memo(({ title, marginLeft = 6 }: { title: string, marginLeft?: number }) => (
  <View style={{ minHeight: WEAR_SIZE.listHeaderHeight, justifyContent: 'center', marginLeft, marginTop: 4 }}>
    <WearText variant="titleMedium" color={WEAR_COLORS.onBackground} numberOfLines={2}>{title}</WearText>
  </View>
))
