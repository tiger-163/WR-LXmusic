import { NativeModules } from 'react-native'

interface UnzipResult {
  files: string[]
  skipped: number
  total: number
}

interface ZipModuleType {
  unzip: (zipPath: string, destDir: string, filterExt: string | null) => Promise<UnzipResult>
}

const { ZipModule } = NativeModules as { ZipModule: ZipModuleType }

/**
 * husk 定制：解压 zip 压缩包（用于批量导入自定义音源）
 * @param zipPath 压缩包绝对路径
 * @param destDir 解压目标目录
 * @param filterExt 仅解压指定扩展名（不含点），如 'js'
 */
export const unzip = async(zipPath: string, destDir: string, filterExt: string | null = null): Promise<UnzipResult> => {
  if (!ZipModule) throw new Error('ZipModule not available')
  return ZipModule.unzip(zipPath, destDir, filterExt)
}
