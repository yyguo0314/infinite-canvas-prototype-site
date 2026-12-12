# Infinite Canvas 官网

在浏览器中打开根目录的 [index.html](../index.html) 即可预览。网站使用相对路径，字体、图片及脚本均随项目提供，无需构建或启动服务。

## 更新安装包

在仓库根目录执行下列命令。打包使用系统的 `zip`，校验使用 `unzip` 和 `diff`。

```sh
sh site/package-skill.sh
sh site/package-skill.sh --check
```

修改 [SKILL.md](../SKILL.md)、[交互组件](../assets/) 或 [内嵌脚本](../scripts/inline-assets.mjs) 后需重新打包。安装包仅包含上述三项。官网只演示旅行 App，修改官网或旅行演示无需重新打包。

安装命令在 [site.js](site.js) 和 [首页](../index.html) 中使用解压目录作为来源。日后有公开仓库时，可在此替换命令来源并同步安装步骤。静态托管时，保留根目录的 `index.html`、`SKILL.md`、`assets/flows.css`、`assets/flows.js` 和 `site/` 的相对位置。

## 素材

- 旅行示例采用 [Unsplash 授权](https://unsplash.com/license) 的照片。布莱埃斯湖由 [Pietro De Grandi](https://unsplash.com/photos/T7K4aEPoGGk) 和 [Finge Holden](https://unsplash.com/photos/NwJ-bJk4VRE) 拍摄。其他图片来自 [Jack Ward](https://unsplash.com/photos/rknrvCrfS1k)、[Takashi Miyazaki](https://unsplash.com/photos/_VCtujeQNSY)、[Giovanni Nicolini](https://unsplash.com/photos/_hfK_ybZ0as)、[Kevin McMahon](https://unsplash.com/photos/yM1OJiSMTPo) 和 [Chi Nguyen Phung](https://unsplash.com/photos/J1m0-Tg0xNQ)。
- 标题及站名字体使用 Google Fonts 提供的 [Noto Sans SC](fonts/display-OFL.txt) 和 [Manrope](fonts/wordmark-OFL.txt) 字符子集。
- AI 助手图标来自 [Lobe Icons](https://github.com/lobehub/lobe-icons)，附 [MIT 许可证](images/Lobe-Icons-LICENSE.txt)。
