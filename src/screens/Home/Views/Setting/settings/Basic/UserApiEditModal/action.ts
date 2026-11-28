import { importUserApi } from '@/core/userApi'
import { readFile, unlink } from '@/utils/fs'
import { unzip } from '@/utils/nativeModules/zip'
import { log } from '@/utils/log'
import { TEMP_FILE_PATH, toast } from '@/utils/tools'
import { unGzipString } from '@/utils/fs'


export const handleImportScript = async(script: string) => {
  await importUserApi(script).then(() => {
    toast(global.i18n.t('user_api_import_success_tip'))
  }).catch((error: any) => {
    log.error(error.stack)
    toast(global.i18n.t('user_api_import_failed_tip', { message: error.message }), 'long')
  })
}

export const handleImportLocalFile = (path: string) => {
  // toast(global.i18n.t('setting_backup_part_import_list_tip_unzip'))
  void readFile(path).then(async script => {
    if (script == null) throw new Error('Read file failed')
    void handleImportScript(script)
  }).catch((error: any) => {
    toast(global.i18n.t('user_api_import_failed_tip', { message: error.message }), 'long')
  })
}

/**
 * husk 定制：从 zip 压缩包批量导入自定义音源。
 * 流程：解压 → 逐个读取 .js → 调用 importUserApi → 汇总成功/失败数量
 */
export const handleImportZip = (zipPath: string) => {
  const t = global.i18n.t.bind(global.i18n)
  const destDir = `${TEMP_FILE_PATH}_unzip`
  void (async() => {
    let files: string[]
    try {
      const ret = await unzip(zipPath, destDir, 'js')
      files = ret.files
    } catch (error: any) {
      log.error('unzip failed: ' + (error?.message ?? error))
      toast(t('user_api_import_zip_failed', { message: error?.message ?? String(error) }), 'long')
      return
    }

    if (!files.length) {
      toast(t('user_api_import_zip_empty'), 'long')
      return
    }

    let success = 0
    let failed = 0
    const errors: string[] = []
    for (const file of files) {
      try {
        let script = await readFile(file)
        if (script == null) throw new Error('empty file')
        // 部分压缩包内的音源是 gzip 压缩过的文本，尝试解压还原
        if (!/^\s*(\/\*|\(|function|const|let|var|!)/.test(script) && script.startsWith('\u001f')) {
          script = await unGzipString(script)
        }
        await importUserApi(script)
        success++
      } catch (error: any) {
        failed++
        const name = file.split('/').pop() ?? file
        errors.push(`${name}: ${error?.message ?? String(error)}`)
        log.error(`import ${file} failed: ${error?.message ?? error}`)
      }
    }

    // 清理解压产物
    for (const file of files) {
      try {
        await unlink(file)
      } catch { /* ignore */ }
    }

    if (failed) {
      log.warn('batch import partial failures:\n' + errors.join('\n'))
    }
    toast(t('user_api_import_zip_result', { success, failed }), failed ? 'long' : 'short')
  })()
}


