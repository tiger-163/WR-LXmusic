import { updateSetting as mergeSetting } from '@/config/setting'
import state from './state'


export default {
  // mergeSetting(newSetting: Partial<LX.AppSetting>) {
  //   for (const [key, value] of Object.entries(newSetting)) {
  //     // @ts-expect-error
  //     state[key] = value
  //   }
  // },
  initSetting(newSetting: LX.AppSetting) {
    state.setting = newSetting
  },
  updateSetting(newSetting: Partial<LX.AppSetting>) {
    const result = mergeSetting(newSetting)
    // husk 定制：mergeSetting 只同步基本类型，数组类设置（如备用音源列表）需要在这里直接覆盖，
    // 否则点击设置界面后值不会写入 state，也不会广播 configUpdated
    for (const key of Object.keys(newSetting) as Array<keyof LX.AppSetting>) {
      const value = newSetting[key]
      if (!Array.isArray(value)) continue
      if (Array.isArray(state.setting[key]) && JSON.stringify(state.setting[key]) === JSON.stringify(value)) continue
      // @ts-expect-error 动态 key 赋值
      result.setting[key] = value
      if (!result.updatedSettingKeys.includes(key)) result.updatedSettingKeys.push(key)
      // @ts-expect-error 动态 key 赋值
      result.updatedSetting[key] = value
    }
    state.setting = result.setting
    // husk 定制：同步界面风格到全局，供样式层/布局层快速读取
    if (global.lx.uiStyle != result.setting['common.uiStyle']) {
      global.lx.uiStyle = result.setting['common.uiStyle']
    }
    global.state_event.configUpdated(result.updatedSettingKeys, result.updatedSetting)
  },
}

