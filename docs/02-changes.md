# 改动清单（按文件）

> 基于上游 `lx-music-mobile v1.9.2`（git tag 1.9.2）。所有定制处均有 `// husk 定制：` 注释，可全局搜索定位。
> `git diff --stat` 概览：修改 51 个文件（+770 / -123），新增约 20 个文件。

## 一、新增文件

| 文件 | 作用 |
|---|---|
| `src/config/uiScale.ts` | 缩放系数常量：`UI_FORCE_SCALE=1.65`、`LYRIC_EXTRA_SCALE=1.3`。独立文件、零依赖，避免循环引用 |
| `src/core/download/index.ts` | **下载引擎**：串行队列、缓存转存、取链（含 90s 超时与换源重试）、失败重试（同链接→刷新链接换源）、文件校验、失败清理、跳转下载页、对外 API（`downloadMusic` / `exportCurrentMusic` / `pauseTask` / `resumeTask` / `retryTask` / `removeTask` / `showTaskFilePath` / `consumePendingJumpId`） |
| `src/store/download/{state,action,hook,index}.ts` | 下载任务本地 store：增删改查、持久化（`storageDataPrefix.downloadList`）、变更广播 `downloadListUpdated`；`useDownloadList` 每次渲染直接读 store 并返回副本，避免快照过期 |
| `src/core/music/backupApiSource.ts` | **备用音源**：`tryGetUrlFromBackupSources`（顺序回退）、`raceGetUrlFromBackupSources`（加速竞速）；静默切换脚本 + 串行锁 + `finally` 恢复原脚本 |
| `src/core/music/musicExport.ts` | 早期"导出当前歌曲"实现（已被下载引擎取代，保留兼容） |
| `src/screens/Home/Views/Download/index.tsx` | **下载管理页**：Tab（全部/进行中/已完成/失败）、任务卡片（封面/歌名/歌手/音质/进度/速度）、操作（暂停/继续/重试/删除/路径）、滚动定位、点击播放 |
| `src/screens/PlayDetail/components/MusicExportQualityPopup.tsx` | **音质选择弹窗**（屏幕居中）：歌名/歌手 + 各音质档位与文件大小；支持单曲/批量 |
| `src/components/common/MarqueeText.tsx` | **超长文本滚动组件**：测量容器与文本宽度，溢出才左右匀速滚动（停顿→滚到底→停顿→滚回） |
| `src/screens/PlayDetail/{Vertical/Player/components,Horizontal}/MoreBtn/DownloadBtn.tsx` | 横竖屏播放页下载按钮（打开音质弹窗） |
| `src/screens/Home/Views/Setting/settings/Basic/EnableMusicExport.tsx` | 设置项：启用音乐下载（默认关） |
| `src/screens/Home/Views/Setting/settings/Basic/BackupSource.tsx` | 设置项：备用音源列表（勾选/取消/▲▼排序） |
| `src/screens/Home/Views/Setting/settings/Basic/IsAutoCheckUpdate.tsx` | 设置项：自动检测更新（默认关） |
| `src/screens/Home/Views/Setting/settings/Player/IsBufferBoost.tsx` | 设置项：缓冲优选加速（默认关） |
| `src/resources/builtin_sources.json` | **内置音源脚本**（3.5MB，由 `resources/builtin-api-source.zip` 整理，同名保留最新） |
| `src/types/builtin_sources.d.ts` | 内置音源 JSON 的类型声明 |
| `src/utils/pixelRatio.ts`（改） | 缩放与 sp 计算支撑 |

## 二、修改文件

### 配置 / 状态

| 文件 | 改动 |
|---|---|
| `src/app.ts` | 全局缩放分两步赋值：`global.lx.fontSize = fontSize * UI_FORCE_SCALE`，并保留 `import '@/config/globalData'` 副作用导入（关键，勿改） |
| `src/config/globalData.ts` | `global.lx` 初始化（含 `fontSize: 1`、`apiInitPromise`、`gettingUrlId` 等） |
| `src/config/defaultSetting.ts` | 版本迁移 `2.1→2.2→2.3`；新增 `common.backupApiSourceList=[]`、`common.enableMusicExport=false`、`common.isAutoCheckUpdate=false`、`player.isBufferBoost=false`；默认 `sourceNameType='real'`、`playDetail.style.align='center'`、`playDetail.isShowLyricProgressSetting=true`、`search.isShowHistorySearch=true` |
| `src/config/setting.ts` / `src/store/setting/action.ts` | **支持数组类型设置项**的合并与恢复（原实现跳过数组，导致备用源列表写不进去） |
| `src/types/app_setting.d.ts` | 上述设置项类型声明 |
| `src/config/constant.ts` | 新增持久化 key（`downloadList` 等）与导航常量 |
| `src/store/common/state.ts` | 新增 `componentIds`（home/playDetail）等描述 |
| `src/event/stateEvent.ts` | 新增事件：`downloadListUpdated`、`downloadJumpRequested` |

### 音源与播放

| 文件 | 改动 |
|---|---|
| `src/core/init/index.ts` | 初始化流程加入下载列表恢复 |
| `src/core/init/userApi/index.ts` | 内置音源**幂等导入**（同名只保留最新，启动不重复写入） |
| `src/core/userApi.ts` | 新增 `setSilentSwitch`（静默切换标志，抑制 UI 广播与在途请求中断） |
| `src/core/music/index.ts` | `getMusicUrl` 增加 `silentStatus` 透传 |
| `src/core/music/online.ts` | 同上；缓存命中逻辑保持原样 |
| `src/core/music/utils.ts` | `handleGetOnlineMusicUrl` 接收/透传 `silentStatus`；失败时先走备用脚本再换平台 |
| `src/core/player/player.ts` | 取链状态改用 `setGettingUrlStatus`（两行）；新增缓冲优选加速（20s 触发、竞速、中止） |
| `src/core/player/playStatus.ts` | 新增 `getApiSourceName`、`setGettingUrlStatus`（生成两行状态文本） |
| `src/utils/data.ts` | 下载列表持久化读写、`hasMusicUrlByMusic` 等工具 |

### 下载与界面

| 文件 | 改动 |
|---|---|
| `src/screens/Home/Views/Download/index.js` | **删除**（原占位空壳，Metro 会优先解析 `.js` 导致完整页不生效） |
| `src/screens/Home/Vertical/Main.tsx` | 分页**动态化**：`pages` 随 `common.enableMusicExport` 增删下载页；`onPageSelected` 用动态索引；切换后重新对齐页码 |
| `src/screens/Home/Horizontal/Main.tsx` | 横屏兜底：开关关闭时即使 `navActiveId=nav_download` 也不渲染下载页 |
| `src/screens/Home/Vertical/DrawerNav.tsx` / `Horizontal/Aside.tsx` | 导航项按开关显隐 |
| `src/screens/PlayDetail/.../Status.tsx`（横竖屏） | 两行渲染：第一行提示语，第二行 `MarqueeText` 滚动 |
| `src/screens/PlayDetail/Horizontal/Player/PlayInfo.tsx` | 状态栏高度 `height:26 → minHeight:26`，容纳两行 |
| `src/screens/PlayDetail/.../MoreBtn/index.tsx` | 插入下载按钮（第 2-3 按钮之间） |
| `src/components/player/PlayerBar/components/Status.tsx` | 迷你播放条只显示第一行（避免两行挤压） |
| `src/components/common/Popup.tsx` | 新增 `position: 'center'`（音质弹窗居中） |
| `src/components/OnlineList/{index.tsx,ListMenu.tsx,MultipleModeBar.tsx}` | 三点菜单"下载歌曲"；多选栏"下载"；音质弹窗接入 |
| `src/screens/Home/Views/Mylist/MusicList/{index.tsx,ListMenu.tsx,MultipleModeBar.tsx}` | 同上（我的列表） |
| `src/screens/Home/Views/Setting/settings/Basic/{index.tsx,FontSize.tsx}` | 设置项入口；字体预览跟随全局缩放 |
| `src/screens/Home/Views/Setting/settings/Player/index.tsx` | 缓冲加速开关入口 |
| `src/screens/Home/Views/Setting/settings/About.tsx` | "由 husk 修改"署名 |
| `src/navigation/components/PactModal.tsx` | 协议倒计时 20 → 5 秒 |
| `src/screens/PlayDetail/{Vertical,Horizontal}/Lyric.tsx` | 歌词额外放大 `LYRIC_EXTRA_SCALE` |
| `src/lang/{zh-cn,zh-tw,en-us}.json` | 新增 60+ 条文案（下载/音源/竞速/音质/状态/导航），三语同步 |

### Android 原生工程

| 文件 | 改动 |
|---|---|
| `android/app/build.gradle` | `applicationId com.husk.lxmusic`；ABI 拆分（arm64-v8a / universal）；签名指向 `keystore.properties` |
| `android/build.gradle` | `minSdkVersion 26`（Android 8.0+）、构建工具版本、镜像仓库 |
| `android/app/src/main/AndroidManifest.xml` | `package="com.husk.lxmusic"`；放宽 touchscreen / 屏幕方向等硬件要求（手表可安装） |
| `android/app/src/main/res/values/strings.xml` | `app_name = WR:LXmusic` |
| `android/app/src/main/java/com/husk/lxmusic/**` | Java 包路径整体迁移（原 `cn.toside.music.mobile`） |
| `android/keystore.properties` + `android/app/debug.keystore` | 签名配置（见 `04-signing.md`） |

## 三、几处"看起来奇怪"的写法（避免后人踩坑）

1. **`Download/index.js` 被删除**：同一目录同时存在 `index.js` 与 `index.tsx` 时，Metro 优先 `.js`，导致完整下载页从未被加载（曾表现为"有数据但页面空白"）。
2. **`import '@/config/globalData'` 必须是副作用导入**：改用具名导入会触发 Metro 懒加载，`global.lx` 在赋值时还是 `undefined`，直接崩溃。
3. **`useDownloadList` 返回数组副本**：store 用 `unshift` 原地修改数组引用，不返回副本时 `useMemo/FlatList` 不会刷新。
4. **下载 store 更新是"替换对象"**（`state.downloadList[index] = {...old, ...data}`），因此 `runTask` 内部不能用 `task.metadata` 取最新值，改用局部变量 `currentPath`。
5. **`silentStatus` 必须透传到底**：只在最外层截断不够，备用源回退内部也会写播放器状态。
6. **PagerView 页面增删后要 `setPageWithoutAnimation` 重新对齐**，否则原生页码与 JS 索引会错位。
