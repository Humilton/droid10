# droid10

**English** | [简体中文](README.zh-CN.md)

**👉 Visit online: https://droid10.com**

Free, safe, and happy phone use for everyone.

droid10 is a free website for all phone users: no downloads, no sign-up — open the page and play games, use tools, look up vulnerabilities, and download developer software. The free core is complete; we don't sell anxiety and we don't build addictive design.

## What's on the site

- **🎮 Games** — 42 free online mini-games in English and Chinese, playable on phone and desktop, with cross-device level sync after login
  https://droid10.com/games/
- **🧰 Tools** — Practical Android tools and guides
  https://droid10.com/tools/
- **📱 Device library** — Specs and guides for 73 mainstream phones
  https://droid10.com/devices/
- **🩺 Phone tests** — 12 hardware tests in your browser: microphone, keyboard, battery, camera, dead pixels, headphones, and more
  https://droid10.com/tests/
- **⬇️ Downloads** — Latest-version index for Android Studio, SDK, NDK, Gradle, Flutter, VS Code and other developer software, with official links, checksums, and install notes
  https://droid10.com/downloads/
- **🛡️ Vulnerability library** — 6,600+ Android security vulnerabilities (CVEs) with CVSS scores and Chinese summaries
  https://droid10.com/cve/
- **📲 Apps** — Android apps by droid10
  https://droid10.com/apps/

Chinese version: https://droid10.com/ · English version: https://droid10.com/en/

## Tech stack

- Cloudflare Pages + Pages Functions + D1
- Vanilla HTML/CSS/JS; game images in WebP, shared audio library, shared game library `/shared/game-lib.js`
- Bilingual with separate URLs + hreflang, sitemap / llms.txt / IndexNow

## Layout

- `public/` — static site files (home, games, tools, tests, downloads, CVE library, etc.)
- `functions/` — Pages Functions (login, level sync, anonymous measurement, middleware)

## Note

This repository holds the site code for https://droid10.com. Just visit the site — all games and tools are free to use.
