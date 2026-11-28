# WR:LXmusic v1.9.2 · 定制版交付说明

> **📦 版本状态（2026-11-29 更新）**：已发布 **v1.10.0 / versionCode 81**，`apk/v1.10.0/` 内含 5 个 ABI 安装包，使用 husk 专属签名（证书 `CN=husk`）。
>
> 发布地址：https://github.com/tiger-163/WR-LXmusic/releases/tag/v1.10.0
>
> 本轮改动：内置音源精简至 6 个（经真实取链验证）、新增 zip 批量导入音源、设置页默认折叠自定义源/备用源、更新检查指向自有仓库并优先 gh-proxy 加速。
>
> **注意**：更换签名密钥后，从 v1.9.x 升级需先卸载旧版。

> **一句话**：基于开源项目 [lx-music-mobile](https://github.com/lyswhut/lx-music-mobile) v1.9.2，为 **368×448 / 200dpi 安卓智能手表** 深度定制的洛雪音乐，包名 `com.husk.lxmusic`、应用名 `WR:LXmusic`，新增内置音源、备用音源回退、缓冲优选加速、歌曲下载与下载管理等能力。

交付对象无需了解历史对话，读完本文 + `docs/` 即可接手开发、构建、发布。

---

## 1. 交付物清单

| 路径 | 说明 |
|---|---|
| `project/` | **完整可编译源码**（RN 0.73.11 + 原生 Android 工程） |
| `apk/WR-LXmusic-v1.9.2-arm64-v8a.apk` | 单 ABI 包（arm64-v8a），手表与主流手机推荐 |
| `apk/WR-LXmusic-v1.9.2-universal.apk` | 全 ABI 通用包（体积大，兼容性最好） |
| `keys/` | 当前安装包使用的**签名文件 + 口令** |
| `resources/` | 内置音源脚本原始压缩包（已编译进源码，此处留档） |
| `docs/` | 需求（01）、改动清单（02）、构建（03）、签名（04）、调试（05）、约束（06） |
| `build-release.sh` | 一键构建脚本（Linux/macOS） |

---

## 2. 项目基本信息

| 项目 | 值 |
|---|---|
| 上游项目 | lx-music-mobile（洛雪音乐移动版）v1.9.2，git 版本号 `1.9.2` / versionCode `79` |
| 技术栈 | React Native 0.73.11（Hermes 开启，新架构 `newArchEnabled=false`）、TypeScript、Kotlin/Java |
| 应用名 | `WR:LXmusic` |
| 包名 / applicationId | `com.husk.lxmusic` |
| 最低系统 | Android 8.0（API 26） |
| 编译 / 目标 SDK | compileSdk 36、targetSdk 29、buildTools 35.0.0、NDK 26.1.10909125 |
| 目标设备 | 安卓智能手表 368×448、200dpi（同时兼容手机） |
| 全局 UI 缩放 | `1.65`（`src/config/uiScale.ts` 的 `UI_FORCE_SCALE`） |
| 歌词额外缩放 | `1.3`（`LYRIC_EXTRA_SCALE`） |
| 签名 | **Android 默认 debug 证书**（`androiddebugkey` / 口令 `android`），详见 `docs/04-signing.md` |
| 下载目录 | `/sdcard/Download/WR:LXmusic` |

> ⚠️ 当前仍使用 debug 证书签名（便于与历史安装包覆盖升级）。若要上架或长期维护，请按 `docs/04-signing.md` 生成自有证书——**换证书后必须卸载旧版才能安装**。

---

## 3. 需求与实现对照

下表左侧是委托方逐条提出的需求（原文摘要），右侧是实现结论与落点。详细代码位置见 `docs/02-changes.md`。

### 3.1 基础框架

| # | 需求 | 实现 |
|---|---|---|
| 1 | 协议弹窗等待 5 秒 | `src/navigation/components/PactModal.tsx` 倒计时 `20 → 5` |
| 2 | 界面整体放大 | `global.lx.fontSize = 用户字号 × 1.65`，见 `src/app.ts` + `src/config/uiScale.ts` |
| 3 | 保留全部原有功能 | 仅新增开关与入口，未删除任何上游功能 |
| 4 | 安卓 8.0+ / 368×448 / 200dpi 手表适配 | `minSdk 26`；`AndroidManifest.xml` 放宽 touchscreen/屏幕方向等硬件要求 |
| 5 | 云端直接编译出包 | 已产出 arm64-v8a 与 universal 两个 APK |
| 6 | 修改包名 | `com.husk.lxmusic`（Java 包路径、manifest、gradle 全量替换） |
| 7 | 标注"由 husk 修改" | 关键改动处统一 `// husk 定制：…` 注释；关于页署名 |
| 8 | 去掉自动更新，改为开关（默认关） | 新增 `common.isAutoCheckUpdate = false`，开启后才在启动时检查官方仓库 |

### 3.2 音源与播放

| # | 需求 | 实现 |
|---|---|---|
| 9 | 内置指定音源脚本（同名只留最新） | `src/core/init/userApi/index.ts` 启动幂等导入 `src/resources/builtin_sources.json`（由交付的 `resources/builtin-api-source.zip` 生成） |
| 10 | 修复 `Cannot set property 'fontSize' of undefined` 崩溃 | 拆分 `uiScale.ts` 常量文件 + 副作用导入 `globalData`，避免 Metro 懒加载导致的初始化顺序问题 |
| 11 | 播放页歌词再放大 | `LYRIC_EXTRA_SCALE = 1.3`，歌词行在全局缩放下再乘该系数 |
| 12 | 备用音源列表：当前源失败时按顺序尝试 | `common.backupApiSourceList` + `src/core/music/backupApiSource.ts`：静默切换脚本 → 取链 → 恢复原脚本；串行锁防并发 |
| 13 | 应用名改为 `WR:LXmusic` | `android/app/src/main/res/values/strings.xml` |
| 14 | 备用源列表支持点击/排序 | `settings/Basic/BackupSource.tsx`：勾选、取消、▲▼ 排序；修复数组设置无法写入的问题（`setting.ts` 合并逻辑补数组分支） |
| 15 | 歌曲来源默认原名 / 歌词居中 / 可拖动默认开 | `defaultSetting.ts`：`common.sourceNameType='real'`、`playDetail.style.align='center'`、`playDetail.isShowLyricProgressSetting=true` |
| 16 | 再次全局放大到 1.65 | `UI_FORCE_SCALE = 1.65`（曾误改 1.4，已按要求恢复为 1.65） |
| 17 | 字体预览也要跟随全局缩放 | `settings/Basic/FontSize.tsx` 预览文字改用 `setSpText` 同源计算 |
| 18 | 缓冲优选加速开关 | `player.isBufferBoost`（默认关）。取链超过 20s 未开始播放 → 备用源**竞速**（每源 20s 预算），任一方成功即播放并中止其余进程；主/备不重复尝试同一音源 |
| 19 | "歌曲链接获取中"改为两行，第二行显示当前音源与状态 | `src/core/player/playStatus.ts` 的 `setGettingUrlStatus`；播放页横竖屏 `Status.tsx` 两行渲染 |
| 20 | 状态第二行显示不全时左右滚动 | 新组件 `src/components/common/MarqueeText.tsx`：测量溢出后才来回滚动 |

### 3.3 下载与导出

| # | 需求 | 实现 |
|---|---|---|
| 21 | 音乐下载导出（默认关） | `common.enableMusicExport = false`；开启后播放详情页第 2-3 按钮之间出现下载按钮 |
| 22 | 保存到 `Download/WR:LXmusic` | `src/core/download/index.ts` 的 `getExportDir()`，重名自动加序号 |
| 23 | 默认启用搜索历史 | `search.isShowHistorySearch = true` |
| 24 | 点击下载无反应 | 权限请求纳入 try、目录先试写、取链/下载加超时、按下即给提示 |
| 25 | 已缓存歌曲直接转存，不重复下载 | `TrackPlayer.isCached(url)` → 原生 `exportCachedAudio` 拼接缓存为文件 |
| 26 | 点击下载弹音质选择（居中） | `screens/PlayDetail/components/MusicExportQualityPopup.tsx`，`Popup` 新增 `position:'center'` |
| 27 | 仿桌面版下载管理页 | `src/screens/Home/Views/Download/index.tsx`：Tab（全部/进行中/已完成/失败）、进度、操作（暂停/继续/重试/删除/查看路径） |
| 28 | 下载后自动跳到下载管理页对应歌曲 | `downloadJumpRequested` 事件 + `pendingJumpId` 兜底 + 先关闭播放详情页再切页 |
| 29 | 下载页随下载开关显隐 | 导航项与主页分页都按 `common.enableMusicExport` 动态增删 |
| 30 | 列表长按多选批量下载 | `MultipleModeBar`（在线列表 / 我的列表）新增"下载"按钮 |
| 31 | 下载信息不要串到"歌曲链接获取中" | `silentStatus` 参数贯穿 `getMusicUrl` 链路，下载取链不再写播放器状态 |
| 32 | 下载失败按桌面版方案换源重试 | 同链接重试 1 次 → `isRefresh` 刷新链接并允许换源/换平台 → 共 3 次尝试后失败 |
| 33 | 重试后立刻"已完成"且留下错误 m4a | 下载结果校验（体积 + 文件头，排除 JSON/HTML 错误页）+ 重试复用原路径 + 失败即删残缺文件 |
| 34 | 关闭下载开关后仍能左滑进入下载页 | 主页 PagerView 页面列表动态化，关闭开关即移除该页 |
| 35 | 列表三点菜单增加"下载歌曲" | `OnlineList/ListMenu.tsx`、`Mylist/MusicList/ListMenu.tsx`，仅在开关开启时出现 |

---

## 4. 关键机制（接手必读）

### 4.1 全局缩放与崩溃修复

```
用户字号（设置页可选档位/百分比）
        × UI_FORCE_SCALE(1.65)
        = global.lx.fontSize
```
`src/app.ts` 中分两步赋值，`src/config/globalData.ts` 负责初始化 `global.lx`。**注意**：不要改回具名导入 `globalData`，否则 Metro 的懒加载会让 `global.lx` 先被求值为 `undefined`，直接崩溃（历史 bug）。

### 4.2 音源体系

- **内置脚本**：`src/resources/builtin_sources.json`（3.5MB，来自 `resources/builtin-api-source.zip`），首次启动导入；同名脚本只保留最新版本，重复启动幂等。
- **当前音源**：`common.apiSource`，只允许一个生效。
- **备用音源列表**：`common.backupApiSourceList`（最多 5 个，按用户点击顺序）。当前音源取链失败时：
  1. 若缓存中存在该歌曲**已换源**的 `meta.toggleMusicInfo`，先试它（不再换源）；
  2. 依次静默切换备用脚本取链（`setSilentSwitch(true)`，不广播 UI、不打断在途请求，串行锁）；
  3. 仍失败 → `getOtherSource` 找其他平台的同名歌曲；
  4. 结束恢复用户原脚本。

### 4.3 缓冲优选加速

`player.isBufferBoost = true` 时，`setMusicUrl` 起 20s 计时器；超时仍未开始播放则调用 `raceGetUrlFromBackupSources`，按备用源顺序竞速（单源 20s 预算，排除主源已用脚本）；任一方成功 → 播放并置 `isAborted`，其余进程自行退出。

### 4.4 下载引擎（仿桌面版）

串行队列（同一时间只跑一个任务），单任务流程：

1. 权限 / 目录准备 → 清理上一次失败残留（复用原保存路径，不再产生 `歌名 (1).m4a`）。
2. **取链**：`meta.toggleMusicInfo`（不换源）→ 主歌曲（允许换源）；整体 90s 超时，失败自动刷新链接再试一次。
3. **下载**：优先播放器缓存转存，否则 RNFS 下载。
4. **校验**：文件 ≥ 8KB 且文件头不是 `{`/`[`/`<`（防 CDN 返回 JSON/HTML 错误页被当成音频）。
5. **失败重试**：第 1 次失败 → 原链接重试（1s）；第 2 次失败 → `isRefresh:true` 刷新链接 + 换源，重新计算扩展名与路径；第 3 次失败 → 置失败并删除残缺文件。
6. 完成后写回 `status='completed' / progress=100`。

> 权限/磁盘类错误（EACCES/EPERM/ENOSPC/EROFS）不重试，直接失败。

### 4.5 播放状态两行

`setGettingUrlStatus(statusKey)` 生成 `第一行\n第二行`：

- 第一行固定 `歌曲链接获取中...`
- 第二行 `音源：{脚本名} · {状态}`，状态随阶段切换（获取中 / 尝试备用音源 / 加速竞速中 / 换源中）

下载等非播放场景取链时传 `silentStatus: true`，**不会**污染播放页状态。

### 4.6 开关联动一览

`common.enableMusicExport` 关闭时，以下入口全部消失且**无法通过滑动到达**：

- 抽屉导航 / 横屏侧边栏的"下载管理"
- 主页 PagerView 的下载分页（页面数组动态增删，不是隐藏）
- 播放详情页的下载按钮
- 列表多选栏的"下载"
- 歌曲三点菜单的"下载歌曲"

---

## 5. 目录结构（仅列定制相关）

```
project/
├─ src/
│  ├─ app.ts                         # 全局缩放赋值
│  ├─ config/
│  │  ├─ uiScale.ts                  # ★ 缩放系数常量（1.65 / 1.3）
│  │  ├─ defaultSetting.ts           # 新增设置项默认值
│  │  ├─ setting.ts                  # 设置合并（含数组类型支持）
│  │  └─ globalData.ts               # global.lx 初始化
│  ├─ core/
│  │  ├─ download/index.ts           # ★ 下载引擎（取链/重试/换源/校验/跳转）
│  │  ├─ music/backupApiSource.ts    # ★ 备用源回退与竞速
│  │  ├─ music/utils.ts              # handleGetOnlineMusicUrl（silentStatus 透传）
│  │  ├─ music/index.ts, online.ts   # getMusicUrl 入口（silentStatus 透传）
│  │  ├─ player/player.ts            # 取链状态、缓冲竞速
│  │  ├─ player/playStatus.ts        # ★ 两行状态生成
│  │  ├─ init/userApi/index.ts       # 内置音源幂等导入
│  │  └─ userApi.ts                  # 静默切换标志
│  ├─ store/download/                # 下载任务 store（state/action/hook）+ 持久化
│  ├─ screens/
│  │  ├─ Home/Views/Download/        # ★ 下载管理页
│  │  ├─ Home/Vertical/Main.tsx      # ★ 分页动态化（下载开关）
│  │  ├─ Home/Horizontal/Main.tsx    # 横屏页面兜底
│  │  ├─ PlayDetail/.../Status.tsx   # 两行状态（横竖屏各一）
│  │  ├─ PlayDetail/components/MusicExportQualityPopup.tsx
│  │  └─ Home/Views/Setting/settings/… # 各新增开关（含 BackupSource）
│  ├─ components/
│  │  ├─ common/MarqueeText.tsx      # ★ 超长文本左右滚动
│  │  ├─ OnlineList/ListMenu.tsx     # 三点菜单"下载歌曲"
│  │  └─ common/Popup.tsx            # 新增 center 定位
│  ├─ lang/{zh-cn,zh-tw,en-us}.json  # 三语文案同步
│  └─ resources/builtin_sources.json # 内置音源脚本
└─ android/
   ├─ app/build.gradle               # 包名/ABI 拆分/签名
   ├─ app/src/main/AndroidManifest.xml
   ├─ app/src/main/res/values/strings.xml
   ├─ app/debug.keystore             # 当前签名
   └─ keystore.properties            # 签名口令
```

---

## 6. 构建

### 6.1 环境

| 组件 | 版本 |
|---|---|
| Node.js | 22.13.0 |
| JDK | 17（Zulu 17.0.21） |
| Gradle | 8.8（`android/gradle/wrapper`） |
| Android SDK | compileSdk 36 / buildTools 35.0.0 / NDK 26.1.10909125 / CMake 3.22.1 |
| 内存 | 建议 ≥ 8GB（`android/gradle.properties` 已调 JVM 参数） |

### 6.2 步骤

```bash
cd project
npm install                      # 首次
npx react-native bundle --platform android --dev false --entry-file index.js \
    --bundle-output android/app/src/main/assets/index.android.bundle \
    --assets-dest /tmp/rn-assets --reset-cache       # 可选：手动出 JS bundle

cd android
export JAVA_HOME=/path/to/jdk17
export ANDROID_HOME=/path/to/android-sdk
export ANDROID_SDK_ROOT=$ANDROID_HOME
/opt/gradle-8.8/bin/gradle assembleRelease --no-daemon --console=plain
```

产物：`android/app/build/outputs/apk/release/`

- `lx-music-mobile-v1.9.2-arm64-v8a.apk`
- `lx-music-mobile-v1.9.2-universal.apk`

> 也可直接执行根目录 `build-release.sh`（内部已封装上述命令，改一下 env 变量即可）。

### 6.3 常见报错

| 现象 | 处理 |
|---|---|
| `foojay-resolver` 插件解析失败 | 检查网络/镜像；或删除 `settings.gradle` 中该插件块（离线环境） |
| `build-tools;35.0.0` / `CMake` 缺失 | `sdkmanager "build-tools;35.0.0" "cmake;3.22.1"` |
| Gradle 下载慢 | 使用腾讯/阿里云 Maven 镜像（`android/build.gradle` 中已配部分） |
| 打包后界面是旧代码 | **必须** `--reset-cache`；再确认 `Download/` 目录下没有残留的 `index.js` 抢占 `index.tsx`（历史坑） |

---

## 7. 签名与密钥

- 当前签名文件：`project/android/app/debug.keystore`（复制了一份到 `keys/`）
- 口令：`storePassword=android`、`keyAlias=androiddebugkey`、`keyPassword=android`
- 配置位置：`project/android/keystore.properties`

```properties
storeFile=debug.keystore
storePassword=android
keyAlias=androiddebugkey
keyPassword=android
```

**换成自有证书（推荐长期使用）**：

```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore release.keystore -alias wrlxmusic \
  -keyalg RSA -keysize 2048 -validity 36500
# 然后把 release.keystore 放到 android/app/，并修改 android/keystore.properties：
# storeFile=release.keystore
# storePassword=你的口令
# keyAlias=wrlxmusic
# keyPassword=你的口令
```

> ⚠️ 更换证书后签名不同，**无法覆盖安装**，必须先卸载旧版（会丢失本地歌单/设置）。请提前告知使用者。

---

## 8. 自测清单

| 场景 | 预期 |
|---|---|
| 首次启动 | 协议弹窗 5 秒后可同意；界面元素明显放大，无崩溃 |
| 播放任意在线歌曲 | 状态区两行：`歌曲链接获取中...` + `音源：xxx · 获取中`；文字过长时第二行左右滚动 |
| 断网 / 取链失败 | 自动切备用脚本；仍失败则提示失败，不静默卡死 |
| 开启下载开关 | 播放页出现下载按钮、抽屉出现"下载管理"、三点菜单出现"下载歌曲" |
| 点下载 | 居中弹音质选择；确认后自动跳到下载管理页并高亮该曲 |
| 已缓存歌曲下载 | 秒完成（缓存转存），文件可正常播放 |
| 下载中断（关网络） | 状态依次出现"下载失败，正在重试…"→"链接失效，正在换源刷新链接…"→成功或失败 |
| 下载失败后点重试 | 不会立刻"已完成"，也不会残留错误的 m4a |
| 关闭下载开关 | 导航入口消失；**左右滑动无法进入下载页** |
| 列表三点菜单 | 开关开启时有"下载歌曲"，关闭时没有 |

调试命令（设备连电脑）：

```bash
adb logcat | findstr HUSK-DL      # Windows
adb logcat | grep HUSK-DL         # macOS/Linux
```

---

## 9. 已知限制

1. **签名仍是 debug 证书**，不适合正式分发；换证书需卸载旧版。
2. 下载为**串行**队列，多首排队时后面的任务要等前一任务结束。
3. RNFS 不支持断点续传，暂停/重试会从头下载（会先删掉残缺文件）。
4. 备用音源切换依赖原生脚本单例，取链期间切换脚本会短暂影响并发请求（已用串行锁 + 静默模式缓解）。
5. 未做 iOS 端适配（上游工程保留，未验证）。

---

## 10. 交接建议

1. 先读 `docs/01-requirements.md` 了解需求背景，再读 `docs/02-changes.md` 逐文件核对改动。
2. 用 `docs/03-build.md` 在本机跑通一次构建，确认环境无误。
3. 谨慎修改 `src/app.ts` / `globalData.ts` 的导入方式（见 4.1）。
4. 任何新增文案都要同步 `zh-cn / zh-tw / en-us` 三份，否则打包会因 key 缺失报警。
5. 提交前建议执行 `npx tsc --noEmit`，本项目存量 5 处类型错误（`store/player/action.ts` 等）与定制无关，可忽略。
