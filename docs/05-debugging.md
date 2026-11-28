# 调试与排障

## 1. 抓 JS 日志（最简单的方式）

应用内 `console.log/warn` 会输出到 `ReactNativeJS` tag。

```bash
# Windows（adb 目录下）
adb logcat | findstr "ReactNativeJS HUSK-DL"

# macOS / Linux
adb logcat | grep -E "ReactNativeJS|HUSK-DL"
```

> 手表上没有 `grep`，可以先 `adb shell`（进入设备 shell 后直接 `logcat`），filter 只能在外层电脑做。
> Windows 上 `adb logcat | grep` 会报"不是内部或外部命令"，要用 `findstr`。

## 2. 下载相关日志埋点

| 日志片段 | 含义 |
|---|---|
| `[HUSK-DL] exportCurrentMusic called, … info = …` | 点下载时是否取到当前歌曲（`info = null` 即取歌失败） |
| `[HUSK-DL] downloadMusic called, musicInfos = N` | 歌曲是否传进下载入口 |
| `[HUSK-DL] addDownloadTasks, list length = N` | 任务是否写入 store（N 为写入后总数） |
| `download attempt N failed: …` | 第 N 次下载失败及错误信息 |
| `download get url failed, will refresh link: …` | 取链失败，准备换源刷新 |
| `download toggle music url failed: …` | `meta.toggleMusicInfo` 分支失败 |
| `remove previous file failed` / `remove partial file failed` | 清理残缺文件异常（一般可忽略） |

## 3. 典型问题定位

### 3.1 下载页空白

1. 确认 `src/screens/Home/Views/Download/` 下**只有 `index.tsx`**（存在 `index.js` 会抢占）。
2. `useDownloadList()` 是否返回数据：日志里 `addDownloadTasks, list length = N`（N>0）。
3. 下载页是否挂载：页面在 `Vertical/Main.tsx` 的 `pages` 中（需 `common.enableMusicExport = true`）。

### 3.2 下载"秒完成"但文件不能播放

说明服务器返回 HTTP 200 + 错误 JSON/HTML。当前实现会：
1. `validateDownloadedFile` 检查体积（< 8KB 判失败）与文件头（`{` `[` `<` 判失败）；
2. 失败后重试并 `isRefresh` 刷新链接换源。

若仍出现，检查日志中的 `download attempt` 与 HTTP 状态码。

### 3.3 提示"下载超时"却不换源

取链整体预算 90s（`GET_URL_TIMEOUT`），超时会走 `fetchDownloadUrl` 的刷新分支。
若日志中只有一次取链就失败，确认 `fetchDownloadUrl(task, false)` 的 catch 是否被 `isUnrecoverableError` 误判（权限关键字）。

### 3.4 播放页状态不更新 / 被串改成下载信息

- 播放取链应显示两行：`歌曲链接获取中...` + `音源：xxx · 状态`。
- 下载取链传 `silentStatus: true`，**不应**改动播放器状态。若串台，检查调用链是否漏传 `silentStatus`：
  `core/music/index.ts → online.ts → utils.ts → backupApiSource.ts`。

### 3.5 关闭下载开关仍能滑到下载页

`Vertical/Main.tsx` 的 `pages` 必须按 `common.enableMusicExport` 动态生成；
若被改回写死 6 页，就会出现"开关关了但页面还在"的问题（只是导航项被隐藏）。

## 4. 常用调试开关

| 开关 | 位置 | 用途 |
|---|---|---|
| `common.enableMusicExport` | 设置 → 基础 → 启用音乐下载 | 控制全部下载相关 UI |
| `player.isBufferBoost` | 设置 → 播放 → 缓冲优选加速 | 20s 竞速 |
| `common.backupApiSourceList` | 设置 → 基础 → 备用音源 | 顺序回退脚本 |
| `common.isAutoCheckUpdate` | 设置 → 基础 → 自动检测更新 | 启动检查更新 |
| `common.homePageScroll` | 设置 → 基础 → 主页滑动切换 | 关掉后只能点导航，便于区分"滑动"与"点击"问题 |

## 5. 复位应用数据

```bash
# 清除应用数据（等同重装，保留已下载文件）
adb shell pm clear com.husk.lxmusic

# 查看已下载文件
adb shell ls -l /sdcard/Download/WR:LXmusic
```

## 6. 抓完整崩溃堆栈

```bash
adb logcat -b crash          # 仅崩溃缓冲
adb logcat *:E               # 仅 Error 级别
```

若为 Hermes 崩溃，堆栈会是字节码地址，需要 release sourcemap：
构建时 `--sourcemap-output` 生成，再用 `hermesc -source-map` 还原（本项目未归档 sourcemap，需要时重新构建生成）。
