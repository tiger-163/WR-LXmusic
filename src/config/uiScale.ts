// 智能手表定制：界面强制放大倍率（叠加在用户字体设置之上）
// husk 定制：按需求调整为 1.65（叠加在用户字体档位之上）
// 独立常量文件，无任何依赖，避免因具名导入触发 globalData 模块的懒加载/循环依赖
export const UI_FORCE_SCALE = 1.65

// husk 定制：播放页滚动歌词在全局放大之上的额外放大系数
// 歌词行经 AnimatedColorText 的 setSpText 已乘 global.lx.fontSize（含全局放大），
// 这里再乘 LYRIC_EXTRA_SCALE，使歌词相对其他 UI 元素进一步放大，便于小屏手表阅读
export const LYRIC_EXTRA_SCALE = 1.3
