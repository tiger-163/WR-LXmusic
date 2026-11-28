import { memo, useCallback, useMemo, useRef, useState } from 'react'

import { ScrollView, View } from 'react-native'

import SubTitle from '../../components/SubTitle'
import CheckBox from '@/components/common/CheckBox'
import Dialog, { type DialogType } from '@/components/common/Dialog'
import { createStyle } from '@/utils/tools'
import { setApiSource } from '@/core/apiSource'
import { useI18n } from '@/lang'
import apiSourceInfo from '@/utils/musicSdk/api-source-info'
import { useSettingValue } from '@/store/setting/hook'
import { useStatus, useUserApiList } from '@/store/userApi'
import Button from '../../components/Button'
import UserApiEditModal, { type UserApiEditModalType } from './UserApiEditModal'
import Text from '@/components/common/Text'
import { useTheme } from '@/store/theme/hook'
// import { importUserApi, removeUserApi } from '@/core/userApi'

const apiSourceList = apiSourceInfo.map(api => ({
  id: api.id,
  name: api.name,
  disabled: api.disabled,
}))

const useActive = (id: string) => {
  const activeLangId = useSettingValue('common.apiSource')
  const isActive = useMemo(() => activeLangId == id, [activeLangId, id])
  return isActive
}

const Item = ({ id, name, desc, statusLabel, change }: {
  id: string
  name: string
  desc?: string
  statusLabel?: string
  change: (id: string) => void
}) => {
  const isActive = useActive(id)
  const theme = useTheme()
  // const [toggleCheckBox, setToggleCheckBox] = useState(false)
  return (
    <CheckBox marginBottom={5} check={isActive} onChange={() => { change(id) }} need>
      <Text style={styles.sourceLabel}>
        {name}
        {
          desc ? <Text style={styles.sourceDesc} color={theme['c-500']} size={13}>  {desc}</Text> : null
        }
        {
          statusLabel ? <Text style={styles.sourceStatus} size={13}>  {statusLabel}</Text> : null
        }
      </Text>
    </CheckBox>
  )
}

export default memo(() => {
  const t = useI18n()
  const theme = useTheme()
  const list = useMemo(() => apiSourceList.map(s => ({
    // @ts-expect-error
    name: t(`setting_basic_source_${s.id}`) || s.name,
    id: s.id,
  })), [t])
  const setApiSourceId = useCallback((id: string) => {
    setApiSource(id)
  }, [])
  const userApiListRaw = useUserApiList()
  const apiStatus = useStatus()
  const apiSourceSetting = useSettingValue('common.apiSource')
  const userApiList = useMemo(() => {
    const getApiStatus = () => {
      let status
      if (apiStatus.status) status = t('setting_basic_source_status_success')
      else if (apiStatus.message == 'initing') status = t('setting_basic_source_status_initing')
      else status = t('setting_basic_source_status_failed')

      return status
    }
    return userApiListRaw.map(api => {
      const statusLabel = api.id == apiSourceSetting ? `[${getApiStatus()}]` : ''
      return {
        id: api.id,
        name: api.name,
        label: `${api.name}${statusLabel}`,
        desc: [/^\d/.test(api.version) ? `v${api.version}` : api.version].filter(Boolean).join(', '),
        statusLabel,
        // status: apiStatus.status,
        // message: apiStatus.message,
        // disabled: false,
      }
    })
  }, [userApiListRaw, apiStatus, apiSourceSetting, t])

  /* husk 定制：设置页默认折叠自定义源列表，点击按钮后在弹窗中显示编辑界面 */
  const modalRef = useRef<UserApiEditModalType>(null)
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
  const handleShowManage = useCallback(() => {
    modalRef.current?.show()
  }, [])

  // 折叠状态下展示当前正在使用的源，避免"看不到状态"
  const currentSourceName = useMemo(() => {
    const target = userApiList.find(api => api.id == apiSourceSetting)
    if (target) return `${target.name}${target.statusLabel}`
    const builtin = list.find(item => item.id == apiSourceSetting)
    return builtin ? builtin.name : apiSourceSetting
  }, [userApiList, list, apiSourceSetting])

  return (
    <SubTitle title={t('setting_basic_source')}>
      {/* husk 定制：默认折叠，仅显示当前音源 + 操作按钮 */}
      <View style={styles.collapsedRow}>
        <Text style={styles.collapsedText} numberOfLines={1} color={theme['c-600']} size={13}>
          {currentSourceName}
        </Text>
        <Button style={styles.collapsedBtn} onPress={handleShow}>
          {t('setting_basic_source_edit_btn')}
        </Button>
      </View>
      {/* husk 定制：自定义源管理（导入/导出/删除）走原有弹窗 */}
      <View style={styles.btn}>
        <Button onPress={handleShowManage}>{t('setting_basic_source_user_api_btn')}</Button>
      </View>
      {
        visible
          ? (
              <Dialog ref={dialogRef} bgHide={false}>
                <View style={styles.dialogContent}>
                  <Text size={16} style={styles.dialogTitle}>{t('setting_basic_source')}</Text>
                  <ScrollView style={styles.dialogScroll} keyboardShouldPersistTaps="handled">
                    <View style={styles.list}>
                      {
                        list.map(({ id, name }) => <Item name={name} id={id} key={id} change={setApiSourceId} />)
                      }
                      {
                        userApiList.map(({ id, name, desc, statusLabel }) => <Item name={name} desc={desc} statusLabel={statusLabel} id={id} key={id} change={setApiSourceId} />)
                      }
                    </View>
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
      <UserApiEditModal ref={modalRef} />
    </SubTitle>
  )
})

const styles = createStyle({
  list: {
    flexGrow: 0,
    flexShrink: 1,
    // flexDirection: 'row',
    // flexWrap: 'wrap',
  },
  btn: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 4,
    marginRight: 15,
  },
  // husk 定制：折叠态行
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
  // husk 定制：弹窗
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
  sourceLabel: {

  },
  sourceDesc: {

  },
  sourceStatus: {

  },
})
