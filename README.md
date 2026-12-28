# 字嶼 English · Island English

[開啟學習網站](https://atom6150-cmd.github.io/island-english/) · [裝置同步](#裝置同步) · [常見問題](#常見問題)

給繁體中文使用者的英文自學 PWA。每天從四個單字開始，接著練文法、情境閱讀、聽寫與口說。可直接用瀏覽器學習，無需登入。V3.2 使用 GitHub 帳號登入後自動同步，不必建立個人存取權杖。

## 開始學習

1. 開啟網站，選「測英文程度」。18 題文法與語彙題會推薦初、中、進階教材，結果僅供選課參考。
2. 在「今日課程」選擇練習。第一次使用 V3.0 或更新版本當天為第 1 天，可補課或預習。
3. 在「單字學習」選擇「加入智慧複習並評分」。回想後按「忘記、困難、記得、簡單」，FSRS 會計算下次複習時間。
4. 到「學習中心」查看答題正確率、弱項與每週報告，也可以下載文字週報。

| 功能 | 內容 |
| --- | --- |
| 365 天課表 | 七類情境以不同故事與任務組合編排，三個程度合計 4,380 個新字、1,095 個文法例句。複習會再次遇到舊字。 |
| 個人化學習 | 前七天有至少 12 題計分作答時，正確率達 85% 或低於 55% 可調整一級。也能在首頁手動設定。 |
| 圖像單字卡 | 7,298 個詞條、英美音標與錄音、雙語例句、詞語搭配、收藏及錯題。 |
| 聽說練習 | 聽音拼字、例句聽寫、跟讀錄音與回放。語音辨識與裝置朗讀依瀏覽器支援而定。 |
| 工程英文 | 硬體設計、PCB 佈局、電路圖審查、除錯量測、客戶會議、技術信件、專案進度、失效分析。 |
| ChatGPT 家教 | 選擇情境、程度與任務，預覽指令後複製到 ChatGPT，貼上並送出。可在「設定專屬家教」連結個人 ChatGPT 專案。 |

## 裝置同步

選用功能。預設只在本機儲存。此部署限定 GitHub 帳號 **atom6150-cmd** 的私人倉庫 **island-english-progress**。其他訪客可以使用本機學習，但不能存取這個帳號的進度。公開網站原始碼不包含任何帳號權杖或學習紀錄。

### 使用 GitHub 登入

1. 先在進度最多的裝置開啟「裝置同步」。建議先下載一份本機進度備份。
2. 點「使用 GitHub 登入」。已在 V3.1 連線的裝置點「改用 GitHub 登入」。
3. 在 GitHub 確認帳號及字嶼應用程式，授權後回到原本的瀏覽器。若顯示「已同步」，再於其他裝置用同一帳號登入。
4. 如使用安裝版 PWA，請從該 App 內登入。若系統跳到另一個瀏覽器而無法完成授權，請在同一瀏覽器開啟網站並完成整個登入流程。不要清除舊 App 的資料。

每台裝置首次登入一次。應用程式會在連線時自動更新可更新的登入憑證。若授權失效，請按「重新登入 GitHub」。GitHub App 只需一次性安裝在私人倉庫 island-english-progress，不必授權公開網站或其他倉庫。

### 從 V3.1 升級

進度仍寫入原先的 islandV1 本機紀錄與私人倉庫 progress-v1.json，不必搬移資料。原有裝置授權可繼續使用至成功切換或失效。新登入驗證成功後才會替換本機授權。在各裝置確認同步成功之後，可到 [GitHub 個人權杖](https://github.com/settings/personal-access-tokens) 撤銷原先專供字嶼使用的權杖。

### 何時同步、如何合併

- 開啟網站、網路恢復、回到前景時檢查。練習儲存約 3.5 秒後送出，前景使用時約每分鐘再檢查一次。關閉網站或作業系統暫停 App 時不會持續執行。離線作答先保存在本機，下次開啟並連網後補傳。
- 首次合併會將兩台原本獨立的練習次數相加，收藏、錯題和已完成項目合併，課程以較早開始日為準。若兩台是從同一份舊資料複製而來且又各自修改，共同的舊次數可能重複計入。首次同步前會在裝置上額外保留一份快照。
- 之後依上次成功同步的基準累加新增次數。同一個單字的 FSRS 卡片以最近一次評分時間為準。請將兩台的日期與時間設成自動。相同設定同時修改時，以最後送出的本機變更為準。
- 進度以壓縮 JSON 儲存在私人倉庫 progress-v1.json，透過 GitHub Contents API 與檔案版本檢查處理寫入衝突。壓縮不等於加密。具有私人倉庫讀取權限的人可查看檔案及 Git 歷史。
- **不同步**錄音、麥克風內容、ChatGPT 專案網址、家教對話、輸入草稿、權杖或快取音檔。裝置的語音輸入可能使用瀏覽器提供的線上辨識服務。

### 安全與停用

網站使用 GitHub App 的 OAuth 授權碼、隨機 state 與 PKCE。Cloudflare Worker 負責兌換和更新授權，檢查帳號與私人倉庫識別碼。進度檔由瀏覽器直接與 GitHub 同步。應用程式密鑰放在 Workers Secrets，不能放進前端、Git 或 README。

本機登入資料使用瀏覽器產生的不可匯出金鑰加密後存於 IndexedDB。同來源的腳本仍可能存取裝置資料，請只在信任的裝置上登入。在面板按「登出此裝置」只會移除本機登入，不會刪除學習進度。要撤銷整個應用程式，請至 [GitHub 授權管理](https://github.com/settings/apps/authorizations)。

## 手機與離線使用

- iPhone 使用 Safari 的「分享 → 加入主畫面」，Android 使用 Chrome 選單的「安裝應用程式」或「加到主畫面」。
- 首次連網開啟後，等到頁面顯示「可離線使用」。課程、詞庫和固定的家教音檔會快取。Word Atlas 插圖與錄音首次載入需連網，舊快取可能被清除。
- 雲端同步、外部 ChatGPT 對話和部分語音服務需要網路。ChatGPT 回覆不會自動回寫學習進度。

## 常見問題

**看不到新版或同步按鈕？** 連網後將舊分頁與 App 關閉再開，必要時重新整理。先不要清除網站資料，以免刪掉未同步進度。

**同步暫停？** 確認私人倉庫仍為 Private、GitHub App 已安裝於正確倉庫且具備 Contents 讀寫權。禁用儲存、隱私模式或網路問題也可能導致失敗。請先下載本機備份，再排除問題。備份 JSON 供資料留存，現版沒有一鍵匯入功能。

**手機和電腦課表不同？** 確認兩邊都顯示「已同步」，都選「今天」，日期及時區正確。進行中的題目不會被強制打斷，回到課表或重新整理即可查看。

## 本機開發

本專案為靜態網站，不需安裝 npm 套件。使用 Python 3 在倉庫根目錄啟動本機伺服器。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

開啟 [localhost:8080](http://localhost:8080/)。服務工作執行緒和麥克風功能需要 HTTPS 或 localhost。部署至 GitHub Pages 時選 main 分支根目錄，靜態資源更新時同步調整 sw.js 快取版本。

| 檔案 | 用途 |
| --- | --- |
| index.html、fsrs.js | 單字資料、原音、測驗與記憶排程 |
| studio.js、studio.css | 每日練習、錄音與家教銜接 |
| year.js、plan.js、themes.js | 年度課程、分級、閱讀、週報與週考 |
| sync.js | 本機備份、私人倉庫驗證、增量合併與重試 |
| sw.js、manifest.webmanifest、voice/ | PWA 安裝、快取與預先合成的英文語音 |

### 維護者部署

後端原始碼在 backend/worker.mjs，部署設定在 backend/wrangler.json。部署副本時需修改允許的網站來源、回呼 URL、帳號及私人倉庫數字 ID、前端同步目標與登入設定。GitHub App 的回呼 URL 要與前後端完全相符。僅授權進度倉庫 Contents 讀寫。使用 Wrangler 部署 Worker 並分別設定 CLIENT_ID、CLIENT_SECRET、WRAP_KEY 三個 Secrets，最後設定前端公開的 Client ID 及後端 HTTPS 網址。WRAP_KEY 需為安全隨機值，輪替後須重新登入。正式登入不接受 localhost 來源。

## 資料與授權

- 詞庫、插圖及英美與例句錄音來自 [designfuchen / Word Atlas](https://github.com/designfuchen/word-atlas/tree/707b475535483e45dacb65643fb7a13e445ac693)，依 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。詞條經節選、繁體中文轉換、重新編排及製成練習。
- 間隔複習使用 [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)，保留 [MIT 授權聲明](FSRS-LICENSE.txt)。
- 同步介面參考 [GitHub Contents API](https://docs.github.com/en/rest/repos/contents) 與 [GitHub App 授權文件](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app)。
