# Infinite Canvas 官网

首次本地预览前，在仓库根目录执行 `sh site/sync-demo.sh`，再打开 [index.html](../index.html)。更新本地演示时重新执行该命令。

顶部「安装 Skill」和首页「快速安装」都跳转到「安装与更新」。需要 ZIP 时，点击命令下方的「手动安装」，在展开的说明中下载 [主仓库](https://github.com/yyguo0314/infinite-canvas-prototype) 最新 Release 的压缩包。

官网推送到 main 时，GitHub Actions 从安装包提取 flows.css 和 flows.js，随官网一起部署到 Pages。每小时第 23 分钟检查一次组件变化，有变化才重新部署。也可以手动运行 Publish website。

## 中英文切换

顶部的地球图标可选择「跟随系统」「简体中文」或「English」。默认按浏览器首选语言显示，中文（`zh` 和 `zh-*`）使用简体中文，其他语言使用英文。手动选择会保存在当前浏览器，切回「跟随系统」会清除该偏好。禁用本地存储时，手动选择仅对当前页面生效。

静态中文保留在 HTML 中，英文写在纯文本元素的 `data-en` 或对应的 `data-en-aria-label` 等属性中。动态提示和演示文案分别在 `site.js`、`demo.js` 中维护。

批注改稿演示的中文视频和封面使用 `site/media/annotation-to-ai.mp4` 与同名 WebP，英文版使用 `annotation-to-ai-en.mp4` 与同名 WebP。切换语言时，播放器回到对应封面，点击播放才加载视频。两版均为 25 秒，更新时请同步核对时长和 `site.js` 中可选英文字幕的时间点。

## 素材

- 旅行示例采用 [Unsplash 授权](https://unsplash.com/license) 的照片。布莱埃斯湖由 [Pietro De Grandi](https://unsplash.com/photos/T7K4aEPoGGk) 和 [Finge Holden](https://unsplash.com/photos/NwJ-bJk4VRE) 拍摄。其他图片来自 [Jack Ward](https://unsplash.com/photos/rknrvCrfS1k)、[Takashi Miyazaki](https://unsplash.com/photos/_VCtujeQNSY)、[Giovanni Nicolini](https://unsplash.com/photos/_hfK_ybZ0as)、[Kevin McMahon](https://unsplash.com/photos/yM1OJiSMTPo) 和 [Chi Nguyen Phung](https://unsplash.com/photos/J1m0-Tg0xNQ)。
- 标题及站名字体使用 Google Fonts 提供的 [Noto Sans SC](fonts/display-OFL.txt) 和 [Manrope](fonts/wordmark-OFL.txt) 字符子集。
- AI 助手图标来自 [Lobe Icons](https://github.com/lobehub/lobe-icons)，附 [MIT 许可证](images/Lobe-Icons-LICENSE.txt)。
