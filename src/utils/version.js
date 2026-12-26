import { httpGet } from '@/utils/request'
import RNFS from 'react-native-fs'
import { name } from '../../package.json'
import { downloadFile, stopDownload, temporaryDirectoryPath, existsFile, unlink, stat } from '@/utils/fs'
import { getSupportedAbis, installApk, canInstallPackages, openInstallPermissionSettings } from '@/utils/nativeModules/utils'
import { APP_PROVIDER_NAME } from '@/config/constant'

// husk 定制：更新检查与下载均指向自有仓库，不再使用上游 lyswhut/lx-music-mobile
const REPO_OWNER = 'tiger-163'
const REPO_NAME = 'WR-LXmusic'
const REPO_BRANCH = 'wear-m3' // husk 定制：Wear M3 方屏独立分支，独立检查更新

// husk 定制：GitHub 加速代理列表，按顺序尝试，全部失败后才走 GitHub 直链。
// 单个代理挂掉（被墙、限速、返回错误页）不会阻断整个更新流程。
const GH_PROXIES = [
  'https://gh-proxy.com/',
  'https://ghfast.top/',
  'https://ghproxy.net/',
]

const abis = [
  'arm64-v8a',
  'armeabi-v7a',
  'x86_64',
  'x86',
  'universal',
]

// husk 定制：版本信息地址，GitHub 官方源优先 → 代理 → 各类 CDN 镜像兜底。
// 检查更新只读版本清单，直接走官方源可避免代理缓存未同步导致误判「已是最新」。
const rawVersionUrl = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${REPO_BRANCH}/publish/version.json`
const address = [
  [rawVersionUrl, 'direct'],
  ...GH_PROXIES.map(proxy => [`${proxy}${rawVersionUrl}`, 'direct']),
  [`https://cdn.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${REPO_BRANCH}/publish/version.json`, 'direct'],
  [`https://fastly.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${REPO_BRANCH}/publish/version.json`, 'direct'],
  [`https://gcore.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${REPO_BRANCH}/publish/version.json`, 'direct'],
]


const request = async(url, retryNum = 0) => {
  return new Promise((resolve, reject) => {
    httpGet(url, {
      timeout: 10000,
    }, (err, resp, body) => {
      if (err || resp.statusCode != 200) {
        ++retryNum >= 2
          ? reject(err || new Error(resp.statusMessage || resp.statusCode))
          : request(url, retryNum).then(resolve).catch(reject)
      } else resolve(body)
    })
  })
}

const getDirectInfo = async(url) => {
  return request(url).then(info => {
    if (info.version == null) throw new Error('failed')
    return info
  })
}

export const getVersionInfo = async(index = 0) => {
  if (index >= address.length) throw new Error('all version source failed')
  const [url, source] = address[index]
  let promise
  switch (source) {
    case 'direct':
      promise = getDirectInfo(url)
      break
  }

  return promise.catch(async(err) => {
    return getVersionInfo(index + 1)
  })
}

const getTargetAbi = async() => {
  const supportedAbis = await getSupportedAbis()
  for (const abi of abis) {
    if (supportedAbis.includes(abi)) return abi
  }
  return abis[abis.length - 1]
}
let downloadJobId = null
const noop = (total, download) => {}
let apkSavePath

const MIN_APK_SIZE = 5 * 1024 * 1024

// husk 定制：校验下载结果，避免把代理的错误页/截断文件当成安装包
const validateApk = async(path, expectSize = 0) => {
  try {
    if (!await existsFile(path)) return { ok: false, reason: 'file not exist' }
    const info = await stat(path)
    const size = Number(info.size) || 0
    if (size < MIN_APK_SIZE) return { ok: false, reason: `file too small (${size})` }
    // 期望大小已知时（begin 回调拿到的 content-length），允许 1% 误差
    if (expectSize > 0 && Math.abs(size - expectSize) > Math.max(1024, expectSize * 0.01)) {
      return { ok: false, reason: `size mismatch (${size} != ${expectSize})` }
    }
    // APK 本质是 zip，头四字节必须是 PK\x03\x04
    const head = await readHead(path)
    if (head != null && head !== 'PK') return { ok: false, reason: `bad header (${head})` }
    return { ok: true, size }
  } catch (err) {
    return { ok: false, reason: err?.message ?? 'validate error' }
  }
}

// husk 定制：读取文件头两个字符，失败时返回 null（不阻断校验）
const readHead = async(path) => {
  try {
    const head = await RNFS.read(path, 2, 0, 'ascii')
    return typeof head === 'string' ? head : null
  } catch {
    return null
  }
}

// husk 定制：单次下载尝试，返回 { ok, expectSize, error }
const tryDownload = (url, savePath, onDownload) => {
  let expectSize = 0
  let beginStatus = 0
  const { jobId, promise } = downloadFile(url, savePath, {
    progressInterval: 500,
    connectionTimeout: 20000,
    readTimeout: 60000,
    begin({ statusCode, contentLength }) {
      // 注意：这里是原生回调，不能 throw，只记录状态，下载结束后统一判断
      beginStatus = Number(statusCode) || 0
      expectSize = Number(contentLength) || 0
      if (beginStatus >= 200 && beginStatus < 300) onDownload(expectSize, 0)
    },
    progress({ contentLength, bytesWritten }) {
      if (beginStatus && (beginStatus < 200 || beginStatus >= 300)) return
      const total = Number(contentLength) || expectSize
      if (total > 0) expectSize = total
      onDownload(total, bytesWritten)
    },
  })
  downloadJobId = jobId
  return promise.then(async(res) => {
    downloadJobId = null
    const statusCode = Number(res?.statusCode) || beginStatus || 0
    if (statusCode && (statusCode < 200 || statusCode >= 300)) {
      return { ok: false, expectSize, error: new Error(`http ${statusCode}`) }
    }
    const check = await validateApk(savePath, expectSize)
    if (!check.ok) return { ok: false, expectSize, error: new Error(check.reason) }
    return { ok: true, expectSize, size: check.size }
  }).catch((err) => {
    downloadJobId = null
    return { ok: false, expectSize, error: err }
  })
}

const cleanFile = async(path) => {
  try {
    if (await existsFile(path)) await unlink(path)
  } catch {}
}

export const downloadNewVersion = async(version, onDownload = noop, onFallbackToDirect = noop) => {
  const abi = await getTargetAbi()
  const fileName = `${name}-v${version}-${abi}.apk`
  // husk 定制：GitHub 官方直链，所有代理都未同步时才回退到这里
  const directUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/download/v${version}/${fileName}`
  const savePath = temporaryDirectoryPath + '/' + fileName

  if (downloadJobId) {
    try {
      stopDownload(downloadJobId)
    } catch {}
    downloadJobId = null
  }
  // 清掉上次失败留下的残缺文件，避免续写出损坏的安装包
  await cleanFile(savePath)

  // husk 定制：下载时才启用代理加速，代理全部失败后再回退 GitHub 官方源
  const proxyCandidates = GH_PROXIES.map(proxy => `${proxy}${directUrl}`)

  let lastErr = null
  for (let i = 0; i < proxyCandidates.length; i++) {
    const url = proxyCandidates[i]
    onDownload(0, 0)
    const result = await tryDownload(url, savePath, onDownload)
    if (result.ok) {
      apkSavePath = savePath
      return savePath
    }
    lastErr = result.error
    console.warn(`download from ${url} failed:`, result.error?.message)
    await cleanFile(savePath)
  }

  // husk 定制：代理均未同步（可能是新版刚发布、代理还没缓存），回退官方源并提示速度可能降低
  try {
    onFallbackToDirect()
  } catch {}
  onDownload(0, 0)
  const directResult = await tryDownload(directUrl, savePath, onDownload)
  if (directResult.ok) {
    apkSavePath = savePath
    return savePath
  }

  throw directResult.error ?? lastErr ?? new Error('download failed')
}

export const updateApp = async() => {
  if (!apkSavePath) throw new Error('apk Save Path is null')
  // husk 定制：Android 8.0+ 需要用户手动允许「安装未知应用」，缺权限时跳转授权页
  const allowed = await checkInstallPermission()
  if (!allowed) {
    await requestInstallPermission()
    const err = new Error('install permission denied')
    err.code = 'install_permission_denied'
    throw err
  }
  await installApk(apkSavePath, APP_PROVIDER_NAME)
}

// husk 定制：安装权限检查（Android 8.0+ 需用户手动允许「安装未知应用」）
export const checkInstallPermission = async() => {
  try {
    return await canInstallPackages()
  } catch {
    return true
  }
}

export const requestInstallPermission = async() => {
  try {
    await openInstallPermissionSettings()
  } catch {}
}
