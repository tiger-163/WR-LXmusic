package com.husk.lxmusic.zip;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Enumeration;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

/**
 * husk 定制：提供 zip 压缩包解压能力，用于批量导入自定义音源。
 * 仅依赖 JDK 自带 java.util.zip，不引入第三方库。
 */
public class ZipModule extends ReactContextBaseJavaModule {

  private static final String NAME = "ZipModule";

  // 单文件大小上限 8MB，避免异常压缩包耗尽内存
  private static final long MAX_ENTRY_SIZE = 8L * 1024 * 1024;
  // 解压后总大小上限 64MB
  private static final long MAX_TOTAL_SIZE = 64L * 1024 * 1024;
  // 最多解压条目数
  private static final int MAX_ENTRIES = 500;

  public ZipModule(ReactApplicationContext reactContext) {
    super(reactContext);
  }

  @Override
  public String getName() {
    return NAME;
  }

  /**
   * 解压 zip 到指定目录。
   *
   * @param zipPath   压缩包绝对路径
   * @param destDir   解压目标目录（不存在会自动创建）
   * @param filterExt 仅解压指定扩展名（不含点），传 null 或空串表示全部解压
   * @param promise   回调：resolve({ files: string[], skipped: number, total: number })
   */
  @ReactMethod
  public void unzip(String zipPath, String destDir, String filterExt, Promise promise) {
    ZipFile zipFile = null;
    try {
      File src = new File(zipPath);
      if (!src.exists()) {
        promise.reject("ENOENT", "zip file not found: " + zipPath);
        return;
      }

      File outDir = new File(destDir);
      if (!outDir.exists() && !outDir.mkdirs()) {
        promise.reject("EMKDIR", "cannot create dest dir: " + destDir);
        return;
      }

      String extFilter = filterExt == null ? "" : filterExt.trim().toLowerCase();
      if (extFilter.startsWith(".")) extFilter = extFilter.substring(1);

      zipFile = new ZipFile(src);

      WritableArray files = Arguments.createArray();
      int total = 0;
      int skipped = 0;
      long totalBytes = 0;

      Enumeration<? extends ZipEntry> entries = zipFile.entries();
      while (entries.hasMoreElements()) {
        if (total >= MAX_ENTRIES) break;

        ZipEntry entry = entries.nextElement();
        if (entry.isDirectory()) continue;

        String entryName = entry.getName();
        // 防止 Zip Slip 路径穿越
        if (entryName.contains("..")) {
          skipped++;
          continue;
        }

        String lower = entryName.toLowerCase();
        if (!extFilter.isEmpty() && !lower.endsWith("." + extFilter)) {
          skipped++;
          continue;
        }

        // 仅取文件名，扁平化到目标目录，避免嵌套目录结构
        String baseName = entryName;
        int slash = baseName.lastIndexOf('/');
        if (slash >= 0) baseName = baseName.substring(slash + 1);
        if (baseName.isEmpty()) {
          skipped++;
          continue;
        }

        long size = entry.getSize();
        if (size > MAX_ENTRY_SIZE) {
          skipped++;
          continue;
        }
        totalBytes += size > 0 ? size : 0;
        if (totalBytes > MAX_TOTAL_SIZE) break;

        File target = new File(outDir, baseName);
        // 同名文件自动加序号，避免互相覆盖
        if (target.exists()) {
          String stem = baseName;
          String suffix = "";
          int dot = baseName.lastIndexOf('.');
          if (dot > 0) {
            stem = baseName.substring(0, dot);
            suffix = baseName.substring(dot);
          }
          int i = 1;
          while (target.exists()) {
            target = new File(outDir, stem + "_" + i + suffix);
            i++;
          }
        }

        copyEntry(zipFile, entry, target);
        files.pushString(target.getAbsolutePath());
        total++;
      }

      WritableMap result = Arguments.createMap();
      result.putArray("files", files);
      result.putInt("skipped", skipped);
      result.putInt("total", total);
      promise.resolve(result);
    } catch (Throwable e) {
      promise.reject("EUNZIP", e.getMessage() == null ? e.toString() : e.getMessage(), e);
    } finally {
      if (zipFile != null) {
        try {
          zipFile.close();
        } catch (IOException ignored) {
        }
      }
    }
  }

  private void copyEntry(ZipFile zipFile, ZipEntry entry, File target) throws IOException {
    InputStream is = null;
    FileOutputStream os = null;
    try {
      is = new BufferedInputStream(zipFile.getInputStream(entry));
      os = new FileOutputStream(target);
      byte[] buf = new byte[8192];
      int len;
      long written = 0;
      while ((len = is.read(buf)) > 0) {
        written += len;
        if (written > MAX_ENTRY_SIZE) throw new IOException("entry too large: " + entry.getName());
        os.write(buf, 0, len);
      }
      os.flush();
    } finally {
      if (is != null) {
        try {
          is.close();
        } catch (IOException ignored) {
        }
      }
      if (os != null) {
        try {
          os.close();
        } catch (IOException ignored) {
        }
      }
    }
  }
}
