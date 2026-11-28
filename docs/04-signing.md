# 签名与密钥

## 1. 当前签名（交付包内）

当前所有 APK 使用的都是 **Android 默认调试证书**：

| 项 | 值 |
|---|---|
| 文件 | `project/android/app/debug.keystore`（另存一份于 `keys/debug.keystore`） |
| storePassword | `android` |
| keyAlias | `androiddebugkey` |
| keyPassword | `android` |
| 有效期 | 30 年（Android 默认调试证书） |

配置位置：`project/android/keystore.properties`

```properties
storeFile=debug.keystore
storePassword=android
keyAlias=androiddebugkey
keyPassword=android
```

`build.gradle` 读取逻辑（`android/app/build.gradle`）：

```gradle
signingConfigs {
    release {
        if (project.hasProperty('MYAPP_UPLOAD_STORE_FILE')) {
            storeFile file(MYAPP_UPLOAD_STORE_FILE)
            ...
        } else {
            def keystorePropertiesFile = rootProject.file("keystore.properties")
            def keystoreProperties = new Properties()
            keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
            storeFile file(keystoreProperties['storeFile'])
            ...
        }
    }
}
```

> **为什么用 debug 证书**：历史安装包都是它签的，继续用它才能"覆盖安装"保留用户歌单与设置。
> **风险**：debug 证书是公开的，任何人都能签出同签名 APK，**不可用于正式分发**。

## 2. 换成自有证书（推荐）

```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore release.keystore \
  -alias wrlxmusic \
  -keyalg RSA -keysize 2048 -validity 36500
```

把 `release.keystore` 放到 `project/android/app/`，修改 `project/android/keystore.properties`：

```properties
storeFile=release.keystore
storePassword=你的口令
keyAlias=wrlxmusic
keyPassword=你的口令
```

或者不落盘口令，改用命令行属性（优先级更高）：

```bash
gradle assembleRelease \
  -PMYAPP_UPLOAD_STORE_FILE=release.keystore \
  -PMYAPP_UPLOAD_STORE_PASSWORD=你的口令 \
  -PMYAPP_UPLOAD_KEY_ALIAS=wrlxmusic \
  -PMYAPP_UPLOAD_KEY_PASSWORD=你的口令
```

## 3. 换签名的后果（务必提前告知使用者）

- Android 以"包名 + 签名"识别应用，签名变了就是"另一个应用"。
- 覆盖安装会报 `INSTALL_FAILED_UPDATE_INCOMPATIBLE`，**必须先卸载旧版**。
- 卸载会清除应用私有数据：我的列表、播放历史、设置、下载任务记录（**已下载的音频文件仍在 `/sdcard/Download/WR:LXmusic`，不会被删除**）。

## 4. 校验签名

```bash
# 查看 APK 签名信息
apksigner verify --print-certs app-release.apk

# 查看 keystore 内容
keytool -list -v -keystore debug.keystore -storepass android
```

两个 APK 的证书指纹应完全一致，否则无法互相覆盖安装。

## 5. 密钥保管建议

1. `release.keystore` 与口令分开存放（如密码管理器 + 加密备份）。
2. 一旦丢失，已发布版本将**永远无法升级**，只能换包名重新发布。
3. 交付包里的 `debug.keystore` 属于"公开密钥"，不要用于任何正式发布。
