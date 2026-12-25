# 2026 電影回顧

把今年看過的電影排成一到十二月的封面牆，做成回顧卡片，再親手頒獎。免登入，片單只存在使用者自己的瀏覽器裡。

## 上線步驟

1. 把這個資料夾的內容放進一個 GitHub repo。
2. 到 Netlify 選 Add new project，匯入這個 repo。設定會自動從 `netlify.toml` 讀取，不用改。
3. 在 Netlify 專案的 Environment variables 新增 `TMDB_KEY`，值是你的 TMDB 金鑰（API Key 或 Read Access Token 都可以）。
4. 重新部署一次，「找封面」就能用了。

**金鑰只能放在 Netlify 的環境變數，不要寫進程式或 GitHub。**

公開前，請到 TMDB 的 Logos & Attribution 頁面下載官方標誌，存成 `public/tmdb.svg`，頁面底部會自動顯示。這是 TMDB 的使用規定。

不要用拖拉資料夾的方式部署到 Netlify，那樣「找封面」的功能不會被建立。

## 檔案

- `public/index.html`：畫面和樣式
- `public/app.js`：主要功能
- `public/store.js`：存檔、匯入時的檢查
- `public/share.js`：把卡片畫成圖片
- `public/sw.js`、`manifest.webmanifest`：加到主畫面、離線開啟
- `netlify/functions/tmdb.mjs`：替網頁查 TMDB，每個 IP 每分鐘最多 120 次
