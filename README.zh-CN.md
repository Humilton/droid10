# droid10 · 安卓第十站

[English](README.md) | **简体中文**

**👉 在线访问：https://droid10.com**

人人免费、安全、快乐用好手机。

droid10 是一个面向所有手机用户的免费站点：不用下载、不用注册，打开网页就能玩游戏、用工具、查漏洞、下载开发软件。免费核心完整，不卖焦虑，不做成瘾设计。

## 站点内容

- **🎮 游戏** — 42 款免费在线小游戏，中英双语，手机电脑都能玩，登录后关卡跨设备同步
  https://droid10.com/games/
- **🧰 工具** — Android 实用工具与指南
  https://droid10.com/tools/
- **📱 机型库** — 主流机型参数与指南
  https://droid10.com/devices/
- **🩺 手机体检** — 麦克风、键盘、电池、摄像头、坏点、耳机等 12 项硬件检测，浏览器里直接测
  https://droid10.com/tests/
- **⬇️ 下载中心** — Android Studio、SDK、NDK、Gradle、Flutter、VS Code 等开发软件最新版索引，附官方链接、校验值与安装说明
  https://droid10.com/downloads/
- **🛡️ 漏洞库** — 6600+ 条 Android 安全漏洞（CVE），含 CVSS 评分与中文说明
  https://droid10.com/cve/
- **📲 应用** — droid10 出品的 Android 应用
  https://droid10.com/apps/

英文版：https://droid10.com/en/

## 技术栈

- Cloudflare Pages + Pages Functions + D1
- 原生 HTML/CSS/JS，游戏图片 WebP、共享音频库、共享游戏库 `/shared/game-lib.js`
- 中英双语独立 URL + hreflang，sitemap / llms.txt / IndexNow

## 目录

- `public/` — 站点静态文件（首页、游戏、工具、体检、下载、漏洞库等）
- `functions/` — Pages Functions（登录、关卡同步、匿名测量、中间件）

## 说明

本仓库是 https://droid10.com 的站点代码。欢迎访问站点本身，游戏和工具全部免费使用。
