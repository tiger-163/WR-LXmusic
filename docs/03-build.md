# 构建手册

## 1. 环境准备

| 组件 | 版本 | 说明 |
|---|---|---|
| Node.js | 22.13.0（`.nvmrc` 有标注） | `npm install` 用 |
| JDK | 17（Zulu 17.0.21） | Gradle 8.8 要求 JDK 17 |
| Gradle | 8.8 | 使用 `android/gradle/wrapper` 或本机安装均可 |
| Android SDK | compileSdk 36 / targetSdk 29 / buildTools 35.0.0 | 需 `platforms;android-36`、`build-tools;35.0.0` |
| NDK | 26.1.10909125 | track-player 等原生模块需要 |
| CMake | 3.22.1 | 同上 |
| 内存 | ≥ 8GB | `android/gradle.properties` 已配 JVM 参数 |

### SDK 组件安装示例

```bash
sdkmanager "platforms;android-36" "build-tools;35.0.0" \
           "ndk;26.1.10909125" "cmake;3.22.1" "platform-tools"
```

## 2. 依赖安装

```bash
cd project
npm install            # 或 npm ci（有 package-lock.json）
```

> `node_modules` **未打进交付包**（568MB）。依赖清单见 `package.json` / `package-lock.json`。
> 如果 `npm install` 卡在原生模块编译，确认已安装 JDK17 + NDK 后再重试。

## 3. 构建 Release APK

### 方式一：一键脚本

```bash
# 按需修改脚本里的 JAVA_HOME / ANDROID_HOME
bash build-release.sh
```

### 方式二：手动

```bash
cd project/android
export JAVA_HOME=/path/to/jdk-17
export ANDROID_HOME=/path/to/Android/Sdk
export ANDROID_SDK_ROOT=$ANDROID_HOME

# 可选：先单独出 JS bundle，便于检查
cd .. && npx react-native bundle \
  --platform android --dev false --entry-file index.js \
  --bundle-output android/app/src/main/assets/index.android.bundle \
  --assets-dest /tmp/rn-assets --reset-cache

cd android
gradle assembleRelease --no-daemon --console=plain
```

产物目录：`project/android/app/build/outputs/apk/release/`

| 文件 | 说明 |
|---|---|
| `lx-music-mobile-v1.9.2-arm64-v8a.apk` | 单 ABI，约 25MB |
| `lx-music-mobile-v1.9.2-universal.apk` | 全 ABI，约 65MB |

> 输出文件名里的 `lx-music-mobile` 来自 `package.json` 的 `name`，应用显示名由 `strings.xml` 的 `app_name` 决定（`WR:LXmusic`）。

## 4. 构建原理说明

- Gradle 任务 `createBundleReleaseJsAndAssets` 会**自己调用 Metro** 生成 JS bundle 并启用 Hermes 字节码（`hermesEnabled=true`）。
  因此 **不需要**手动把 bundle 复制到 `assets/`；手动复制只用于本地校验。
- Release 打包会压缩 JS，**类名/函数名会被混淆**，不能再用 `grep 函数名` 验证是否打包，只能在 dev bundle（`--dev true`）里查，或 grep 字符串常量。

## 5. 常见问题

| 报错 / 现象 | 原因 | 处理 |
|---|---|---|
| `Could not find com.android.tools.build:gradle:8.6.1` | 仓库不通 | 检查 `android/build.gradle` 的镜像配置 / 网络代理 |
| `build-tools;35.0.0` not found | SDK 组件缺失 | `sdkmanager "build-tools;35.0.0"` |
| `CMake 3.22.1` not found | 同上 | `sdkmanager "cmake;3.22.1"` |
| `foojay-resolver` 插件下载失败 | 需要访问 plugin portal | 离线环境可注释 `settings.gradle` 中的 foojay 块 |
| 打包后仍是旧界面 | Metro 缓存 | `--reset-cache`；并确认 `Views/Download/` 下没有残留 `index.js` |
| `Daemon disappeared` / OOM | 内存不足 | 提高内存或 `--no-daemon` 单线程构建 |
| 安装报 `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | 签名与旧版不一致 | 卸载旧版，或使用同一 `debug.keystore` |

## 6. 校验产物

```bash
# 1) 确认包名/版本
aapt dump badging app-release.apk | head -3

# 2) 抽出 bundle 查字符串（Hermes 字符串表会去重，命中 1 次即存在）
unzip -o -q app-release.apk assets/index.android.bundle -d /tmp/chk
grep -ao "download_error_invalid_file" /tmp/chk/assets/index.android.bundle | wc -l

# 3) 安装到设备
adb install -r app-release.apk
```
