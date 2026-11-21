# 喵喵续播助手 · Android v1.0.0 🐈‍⬛

本项目是独立的 Android Java 实验工具，用于给**普通视频播放器**恢复播放：
- 识别目标 App 无障碍界面中的明确续播按钮（继续播放、重试、重新加载等），自动点击。
- 当 Android MediaSession 报告播放暂停、错误或缓冲异常时尝试发出 `play()` 恢复指令。
- 仅监听用户选择的目标 App，提供悬浮猫球开关、操作记录和失败保护。
- 不自动代确认学习签到、学时验证、考试验证等内容。无网络权限。
- 对未向系统提供可访问控件或 MediaSession 的播放器，不保证生效。

## 手机下载 APK

打开本仓库的 **Actions → Build Meow Video Helper Android APK**，选择成功的构建运行，进入 **Artifacts** 下载 `MeowVideoHelper-debug-apk`，解压后安装 `app-debug.apk`。

如果本分支尚未被合并到 main，可在 Actions 页面选择相应分支，或从本分支的提交进入对应 workflow run。

## 源码恢复

因为通过连接器传送，这份源码以五段 Base64 的压缩包保存于 `payload/`，而不是直接展开写进项目（编译时会自动展开）。可在 Linux/macOS/WSL 环境恢复为普通 Android Studio 工程：

```sh
mkdir -p project
cat payload/p*.b64 | base64 --decode > /tmp/meow-video-src.tar.bz2
echo '9b96a178a1013e4609cebcf9ce4c808657f033d5335073bfef4311d572612eb5  /tmp/meow-video-src.tar.bz2' | sha256sum --check
tar -xjf /tmp/meow-video-src.tar.bz2 -C project
```

编译后的 Actions Artifact 也会包含展开后的 `MeowVideoHelper-source` 文件夹，方便直接修改。

源码版本: **1.0.0** · Android 8+ · Java 17 · Gradle 8.9 · AGP 8.7.3。

## 开发状态

按钮匹配规则的 8 项本地单元烟雾测试通过。实际安卓 APK 编译、设备权限与具体播放器兼容性，以 GitHub Actions 和真机测试结果为准。