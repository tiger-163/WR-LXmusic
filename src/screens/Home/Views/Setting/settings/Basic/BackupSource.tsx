import { memo, useCallback, useMemo, useRef, useState } from 'react'
import { ScrollView, TouchableOpacity, View } from 'react-native'
import SubTitle from '../../components/SubTitle'
import CheckBox from '@/components/common/CheckBox'
import Text from '@/components/common/Text'
import Dialog, { type DialogType } from '@/components/common/Dialog'
import Button from '../../components/Button'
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

  /* husk 定制：默认折叠备用源编辑界面，点击按钮后在弹窗中显示 */
  const [visible, setVisible] = useState(false)
  const dialogRef = useRef<DialogType>(null)
  const handleShow = useCallback(() => {
    setVisible(true)
    requestAnimationFrame(() => {
      dialogRef.current?.setVisible(true)
    })
  }, [])
  const handleHide = useCallback(() => {
    dialogRef.current?.setVisible(false)
  }, [])

  return (
    <SubTitle title={t('setting_basic_backup_source')}>
      {/* husk 定制：默认折叠备用源编辑界面，点击按钮后在弹窗中显示 */}
      <View style={styles.collapsedRow}>
        <Text style={styles.collapsedText} color={theme['c-600']} size={13} numberOfLines={1}>
          {
            currentList.length
              ? currentList.map(id => userApiList.find(api => api.id === id)?.name ?? id).join(' → ')
              : t('setting_basic_backup_source_empty')
          }
        </Text>
        <Button style={styles.collapsedBtn} onPress={handleShow}>
          {t('setting_basic_backup_source_edit_btn')}
        </Button>
      </View>
      {
        visible
          ? (
              <Dialog ref={dialogRef} bgHide={false}>
                <View style={styles.dialogContent}>
                  <Text size={16} style={styles.dialogTitle}>{t('setting_basic_backup_source')}</Text>
                  <Text color={theme['c-300']} size={12}>{t('setting_basic_backup_source_desc')}</Text>
                  <ScrollView style={styles.dialogScroll} keyboardShouldPersistTaps="handled">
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
                  </ScrollView>
                </View>
                <View style={styles.dialogBtns}>
                  <Button style={{ ...styles.btn, backgroundColor: theme['c-button-background'] }} onPress={handleHide}>
                    <Text size={14} color={theme['c-button-font']}>{t('close')}</Text>
                  </Button>
                </View>
              </Dialog>
            )
          : null
      }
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
  // husk 定制：折叠态与弹窗
  collapsedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  collapsedText: {
    flexGrow: 1,
    flexShrink: 1,
    marginRight: 8,
  },
  collapsedBtn: {
    flexGrow: 0,
    flexShrink: 0,
  },
  dialogContent: {
    flexShrink: 1,
    paddingHorizontal: 8,
    paddingTop: 15,
    paddingBottom: 10,
    flexDirection: 'column',
  },
  dialogTitle: {
    marginBottom: 15,
    textAlign: 'center',
  },
  dialogScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  dialogBtns: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 15,
    paddingLeft: 15,
  },
  btn: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 4,
    marginRight: 15,
  },
})
