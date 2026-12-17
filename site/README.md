# [Prototype Design 官网](https://yyguo0314.github.io/prototype-design-site/)

首次本地预览前，在仓库根目录执行 `sh site/sync-demo.sh`，再打开 [index.html](../index.html)。同步需要 curl、Python 3 和 unzip。需要更新本地演示或更新日志时，重新执行该命令。

顶部「安装 Skill」和首页「快速安装」都跳转到「安装与更新」。需要 ZIP 时，点击命令下方的「手动安装」，在展开的说明中下载 [主仓库](https://github.com/yyguo0314/prototype-design) 最新 Release 的压缩包。

## 更新日志同步

官网推送到 main 或手动运行 Publish website 时，GitHub Actions 会同步 [主仓库 Releases](https://github.com/yyguo0314/prototype-design/releases) 并部署。每小时第 23 分钟也会检查一次，仅在发布记录或演示组件变化时重新部署。只修改发布说明也会触发更新。同步失败时不会覆盖已部署的页面。

`site/sync-demo.sh` 在构建时读取 GitHub Releases API，以 GitHub 标记的 Latest 为首条，再按发布时间倒序展示最多 4 个其他正式版本。补发旧版不会挤掉 Latest，草稿和预发布版本不展示。

同一份 Release 正文使用 `## 简体中文` 和 `## English` 两个二级标题，段内小标题从三级开始。官网按当前语言显示对应段落，切换语言时同步更新正文和日期。缺少对应段落的旧版说明会显示原始 Release 链接。补译时直接编辑该版本的 GitHub Release 正文即可，无需重打标签或重新打包。

脚本下载同一版本的 `prototype-design.zip`，从包内的 `prototype-design/assets/` 提取 `flows.css` 和 `flows.js`，并将发布记录写入 `assets/releases.js`。这三个文件由构建生成，无需提交。访客浏览器从站内读取更新日志和演示组件。

## 官网流量统计

[site.js](site.js) 仅在正式官网首页异步加载 Google 代码 `GTM-5HCPSJNT`，当前 GA4 目标为 `G-N4SWC37VXC`。首次浏览由 Google 代码自动记录。保留增强型衡量中的文件下载和出站点击，避免再添加一套 Google 代码或手动发送 `page_view`。

| 事件 | 统计口径 |
| --- | --- |
| `install_click`、`install_view` | 点击安装入口（`entry_point` 为 `nav`、`header` 或 `hero`），以及安装命令首次进入视口 |
| `agent_select`、`install_copy` | 切换助手、成功复制安装命令，均带 `agent`。复制失败后仅选中文字不计入 |
| `prompt_copy` | 成功复制示例提示词 |
| `demo_interact` | 首次操作演示控件、激活连线或输入搜索内容。仅打开导览不计入 |
| `video_play`、`video_complete` | 视频首次开始播放、首次播放结束，暂停后继续不重复计数 |

自定义事件携带界面语言 `site_language`。按这些参数拆分常规报表时，在 GA4 中将 `site_language`、`entry_point`、`agent` 注册为事件级自定义维度。手动下载看 `file_download` 中扩展名为 `zip` 的事件。同一点击也可能记录为出站 `click`，两者不要相加。复制和下载点击只能衡量安装意向，更新也使用同一条命令。

本地预览、同域其他项目、开启 DNT 或 GPC 的浏览器不加载统计。GA4 站内搜索会从原始网址读取参数，即使覆盖 `page_location` 也可能单独发送 `view_search_results`。因此带 `q`、`s`、`search`、`query` 或 `keyword` 参数的访问直接跳过。推广链接可用 `?utm_source=github&utm_medium=readme&utm_campaign=launch`，值用英文字母开头，限 64 个字母、数字、下划线或短横线，请勿填入个人信息。

## 中英文切换

顶部的地球图标可选择「跟随系统」「简体中文」或「English」。默认按浏览器首选语言显示，中文（`zh` 和 `zh-*`）使用简体中文，其他语言使用英文。手动选择会保存在当前浏览器，切回「跟随系统」会清除该偏好。禁用本地存储时，手动选择仅对当前页面生效。

静态中文保留在 HTML 中，英文写在纯文本元素的 `data-en` 或对应的 `data-en-aria-label` 等属性中。动态提示和演示文案分别在 `site.js`、`demo.js` 中维护。

批注改稿演示的中文视频和封面使用 `site/media/annotation-to-ai.mp4` 与同名 WebP，英文版使用 `annotation-to-ai-en.mp4` 与同名 WebP。切换语言时，播放器回到对应封面，点击播放才加载视频。两版均为 25 秒，更新时请同步核对时长和 `site.js` 中可选英文字幕的时间点。

## 素材

- 旅行示例采用 [Unsplash 授权](https://unsplash.com/license) 的照片。布莱埃斯湖由 [Pietro De Grandi](https://unsplash.com/photos/T7K4aEPoGGk) 和 [Finge Holden](https://unsplash.com/photos/NwJ-bJk4VRE) 拍摄。其他图片来自 [Jack Ward](https://unsplash.com/photos/rknrvCrfS1k)、[Takashi Miyazaki](https://unsplash.com/photos/_VCtujeQNSY)、[Giovanni Nicolini](https://unsplash.com/photos/_hfK_ybZ0as)、[Kevin McMahon](https://unsplash.com/photos/yM1OJiSMTPo) 和 [Chi Nguyen Phung](https://unsplash.com/photos/J1m0-Tg0xNQ)。
- 标题及站名字体使用 Google Fonts 提供的 [Noto Sans SC](fonts/display-OFL.txt) 和 [Manrope](fonts/wordmark-OFL.txt) 字符子集。
- AI 助手图标来自 [Lobe Icons](https://github.com/lobehub/lobe-icons)，附 [MIT 许可证](images/Lobe-Icons-LICENSE.txt)。
