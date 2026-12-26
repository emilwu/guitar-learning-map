---
title: "Guitar Learning Map 網站內容與檔案說明"
version: 1.2.0
updated_at: "2026-10-26T00:00:00+08:00"
status: published_verified
summary: >-
  說明已發布 GitHub Pages 網站的內容來源、檔案職責、互動資料、公開網址與驗證邊界。
section_index:
  - "網站目的"
  - "發布結果"
  - "檔案職責"
  - "內容範圍"
  - "互動與隱私"
  - "發布前檢查"
---

# Guitar Learning Map 網站內容與檔案說明

## 網站目的

網站把 Stage 1–4 已驗證課程與十六個 YouTube 播放清單組合成一個可操作的學習地圖。其中 15 個為不公開（unlisted），需透過連結開啟；Stage 4N（Neo-Soul／Mateus）為私人。YouTube 清單本身可獨立學習；網站另外提供程度判斷、每週唯一任務、能力閘門、補強分流與本機進度。

## 發布結果

- 公開網站：https://emilwu.github.io/guitar-learning-map/
- Repository：https://github.com/emilwu/guitar-learning-map
- GitHub Pages 來源：`main` branch、repository root `/`。
- HTTPS 已強制啟用，Pages build 與首頁／資源讀取已通過。

## 檔案職責

| 檔案 | 用途 |
|---|---|
| `index.html` | 首頁、程度判斷、每週三步流程、階段出口、Playlist Library 與方法說明 |
| `styles.css` | 深色編輯式視覺、桌面／行動版版面、每週流程與計劃頁版面 |
| `app.js` | Stage 切換、每週步驟、進度、程度建議、Playlist 篩選與本機儲存 |
| `data/curriculum.js` | Stage 1–4 課程、週次、能力閘門與十六個已驗證 Playlist IDs |
| `data/guided-flow.js` | 每週學習方式、影片提示與練習工具連結；由建置腳本產生 |
| `data/stage4.js` | 第一版 Stage 4 原型資料；保留作版本稽核，不再由首頁載入 |
| `plan/*.html` | 學習計劃總覽、Stage 1–4 與分類附錄；由建置腳本產生。`plan/transcribe.html` 是獨立主題附錄，建置時保留、不覆寫 |
| `plan/transcribe.js` | 抓歌／採譜附錄的 Web Audio 點擊發聲 |
| `content/plan/` | 計劃頁的 Markdown 來源 |
| `content/guided-flow.mjs` | 每週流程的編輯來源 |
| `scripts/build-plan.mjs` | 把 Markdown 與每週流程轉成靜態 HTML 與 `data/guided-flow.js` |
| `.nojekyll` | 讓 GitHub Pages 直接提供靜態檔案 |

## 內容範圍

- Stage 1：4 週、每日 18 分鐘。
- Stage 2：9 週、每日 20–24 分鐘。
- Stage 3：20 週共同主線與完成後 4 週選修、每日 30 分鐘。
- Stage 4：16 週共同核心與 4 週單一曲風專修、每日 35 分鐘。
- 十五個播放清單為不公開（unlisted），Stage 4N 為私人；Bass、Stage 5、器材與舊清單清理不在網站 V1 範圍。
- 獨立主題附錄「抓歌／採譜」提供旋律抓音、和弦判斷、圖示、出處連結，以及以陳粒〈小半〉和弦進行製作的教學發聲示範。

## 互動與隱私

網站把目前 Stage、程度勾選、每週完成狀態、Playlist 篩選、上次停下的步驟，以及階段出口勾選保存在瀏覽器 `localStorage`，鍵名仍是 `guitar-learning-map-v1`。週完成的鍵是 `stageId-週次`。沒有登入、分析追蹤、伺服器資料庫或上傳功能。練習工具以 iframe 嵌在第 3 步，開啟時會帶 `?from=map`。

## 發布前檢查

1. 檢查桌面與手機版的導覽、Stage 切換與週卡片。
2. 透過連結抽查十五個不公開 Playlist，並用擁有 YouTube 頻道的帳號抽查 Stage 4N 私人清單。
3. 驗證重新整理後進度仍存在，重設只清除目前 Stage。
4. 使用實際手機與桌面瀏覽器抽查導覽、可讀性，以及不公開清單的連結開啟與 Stage 4N 私人清單的登入行為。
