import { httpGet } from '@/utils/request'
import { name } from '../../package.json'
import { downloadFile, stopDownload, temporaryDirectoryPath } from '@/utils/fs'
import { getSupportedAbis, installApk } from '@/utils/nativeModules/utils'
import { APP_PROVIDER_NAME } from '@/config/constant'

// husk 定制：更新检查与下载均指向自有仓库，不再使用上游 lyswhut/lx-music-mobile
const REPO_OWNER = 'tiger-163'
const REPO_NAME = 'WR-LXmusic'
const REPO_BRANCH = 'main'
// husk 定制：GitHub 加速代理，优先使用，失败自动回退直链
const GH_PROXY = 'https://gh-proxy.com/'

const abis = [
  'arm64-v8a',
  'armeabi-v7a',
  'x86_64',
  'x86',
  'universal',
]

// husk 定制：优先 gh-proxy 代理，其次 GitHub 直链，再退各类镜像
const rawVersionUrl = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${REPO_BRANCH}/publish/version.json`
const address = [
  [`${GH_PROXY}${rawVersionUrl}`, 'direct'],
  [rawVersionUrl, 'direct'],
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
  const [url, source] = address[index]
  let promise
  switch (source) {
    case 'direct':
      promise = getDirectInfo(url)
      break
  }

  return promise.catch(async(err) => {
    index++
    if (index >= address.length) throw err
    return getVersionInfo(index)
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

// husk 定制：下载任务，优先 gh-proxy 加速，失败回退 GitHub 直链
const doDownload = (url, savePath, onDownload, isProxy) => {
  const { jobId, promise } = downloadFile(url, savePath, {
    progressInterval: 500,
    connectionTimeout: 20000,
    readTimeout: 30000,
    begin({ statusCode, contentLength }) {
      onDownload(contentLength, 0)
    },
    progress({ contentLength, bytesWritten }) {
      onDownload(contentLength, bytesWritten)
    },
  })
  downloadJobId = jobId
  return promise.catch((err) => {
    // 代理下载失败时回退直链重试一次
    if (isProxy) return doDownload(url.replace(GH_PROXY, ''), savePath, onDownload, false)
    throw err
  })
}

export const downloadNewVersion = async(version, onDownload = noop) => {
  const abi = await getTargetAbi()
  const fileName = `${name}-v${version}-${abi}.apk`
  const directUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/download/v${version}/${fileName}`
  const proxyUrl = `${GH_PROXY}${directUrl}`
  const savePath = temporaryDirectoryPath + '/' + fileName

  if (downloadJobId) stopDownload(downloadJobId)

  return doDownload(proxyUrl, savePath, onDownload, true).then(() => {
    apkSavePath = savePath
    return updateApp()
  })
}

export const updateApp = async() => {
  if (!apkSavePath) throw new Error('apk Save Path is null')
  await installApk(apkSavePath, APP_PROVIDER_NAME)
}
