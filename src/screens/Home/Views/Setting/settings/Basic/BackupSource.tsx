import { memo, useCallback, useMemo, useRef } from 'react'
import { TouchableOpacity, View } from 'react-native'
import SubTitle from '../../components/SubTitle'
import CheckBox from '@/components/common/CheckBox'
import Text from '@/components/common/Text'
import { createStyle } from '@/utils/tools'
import { useI18n } from '@/lang'
import { useTheme } from '@/store/theme/hook'
import { useSettingValue } from '@/store/setting/hook'
import { useUserApiList } from '@/store/userApi'
import { updateSetting } from '@/core/common'
import settingState from '@/store/setting/state'


const MAX_BACKUP = 5

const Item = ({ name, desc, order, selected, canMoveUp, canMoveDown, onPress, onMoveUp, onMoveDown }: {
  name: string
  desc?: string
  order: number
  selected: boolean
  canMoveUp: boolean
  canMoveDown: boolean
  onPress: () => void
  onMoveUp: () => void
  onMoveDown: () => void
}) => {
  const theme = useTheme()
  return (
    <View style={styles.row}>
      <View style={styles.checkWrap}>
        <CheckBox marginBottom={5} check={selected} onChange={onPress}>
          <Text style={styles.sourceLabel}>
            {selected ? `${order}. ` : ''}{name}
            {
              desc ? <Text style={styles.sourceDesc} color={theme['c-500']} size={13}>  {desc}</Text> : null
            }
          </Text>
        </CheckBox>
      </View>
      {selected
        ? (
          <>
            <TouchableOpacity style={styles.moveBtn} activeOpacity={0.4} disabled={!canMoveUp} onPress={onMoveUp}>
              <Text color={canMoveUp ? theme['c-primary'] : theme['c-400']} size={16}>▲</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.moveBtn} activeOpacity={0.4} disabled={!canMoveDown} onPress={onMoveDown}>
              <Text color={canMoveDown ? theme['c-primary'] : theme['c-400']} size={16}>▼</Text>
            </TouchableOpacity>
          </>
          )
        : null}
    </View>
  )
}

export default memo(() => {
  const t = useI18n()
  const theme = useTheme()
  const userApiList = useUserApiList()
  const backupList = useSettingValue('common.backupApiSourceList')
  // 始终读取最新设置值，避免闭包捕获旧数组
  const backupRef = useRef(backupList)
  backupRef.current = backupList

  const saveList = useCallback((list: string[]) => {
    updateSetting({ 'common.backupApiSourceList': list })
  }, [])

  const handleToggle = useCallback((id: string) => {
    const current = backupRef.current
    const idx = current.indexOf(id)
    let next: string[]
    if (idx >= 0) {
      next = current.filter(item => item !== id)
    } else {
      if (current.length >= MAX_BACKUP) return
      next = [...current, id]
    }
    saveList(next)
  }, [saveList])

  const handleMove = useCallback((id: string, offset: number) => {
    const current = [...backupRef.current]
    const idx = current.indexOf(id)
    const target = idx + offset
    if (idx < 0 || target < 0 || target >= current.length) return
    ;[current[idx], current[target]] = [current[target], current[idx]]
    saveList(current)
  }, [saveList])

  const orderMap = useMemo(() => {
    const map = new Map<string, number>()
    backupList.forEach((id, index) => map.set(id, index + 1))
    return map
  }, [backupList])

  // 兼容极老版本设置缺字段的情况
  const currentList = Array.isArray(settingState.setting['common.backupApiSourceList'])
    ? settingState.setting['common.backupApiSourceList']
    : []

  return (
    <SubTitle title={t('setting_basic_backup_source')}>
      <Text color={theme['c-300']} size={12}>{t('setting_basic_backup_source_desc')}</Text>
      <View style={styles.list}>
        {
          userApiList.map(api => {
            const order = orderMap.get(api.id) ?? -1
            const version = api.version
            const desc = version ? (/^\d/.test(version) ? `v${version}` : version) : undefined
            return (
              <Item
                key={api.id}
                name={api.name}
                desc={desc}
                order={order}
                selected={order >= 0}
                canMoveUp={order > 1}
                canMoveDown={order >= 0 && order < currentList.length}
                onPress={() => handleToggle(api.id)}
                onMoveUp={() => handleMove(api.id, -1)}
                onMoveDown={() => handleMove(api.id, 1)}
              />
            )
          })
        }
      </View>
      {currentList.length >= MAX_BACKUP
        ? <Text color={theme['c-300']} size={12}>{t('setting_basic_backup_source_full')}</Text>
        : null}
    </SubTitle>
  )
})

const styles = createStyle({
  list: {
    flexGrow: 0,
    flexShrink: 1,
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkWrap: {
    flexGrow: 0,
    flexShrink: 1,
  },
  moveBtn: {
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  sourceLabel: {},
  sourceDesc: {},
})
