# 本機資料型靜態網站共用模板

此模板適用於需要「本機可開啟、資料可更新、圖片獨立管理、可搜尋篩選、可查看詳情」的單頁靜態網站，例如卡牌庫、商品資料庫、作品集、知識卡、角色圖鑑、課程資料庫。

## 核心目標

- 零後端：不需要伺服器即可使用。
- 本機優先：主要入口為單一 `standalone.html`。
- 資料分離：內容以 CSV 管理，可由 Google Sheet 匯出或本機編輯。
- 圖片分離：圖片放在獨立資料夾，由 CSV 欄位指定路徑。
- 可重建：保留 scripts 與測試時，可重新產生 standalone。
- 可瘦身：交付時可刪除 `node_modules/` 與 `dist/`。

## 建議檔案結構

```text
project-name/
  standalone.html
  assets/
    placeholder-card.svg
    cards/
      item-001.jpg
      item-002.jpg
  data/
    sample-items.csv
  scripts/
    generate-standalone.mjs
    generate-local-csv.mjs
  src/
    cardData.js
    localCardsCsv.js
  tests/
    card-data.test.mjs
  package.json
  package-lock.json
  README.md
```

若只要交付最小純本機版本，可只保留：

```text
project-name/
  standalone.html
  assets/
  data/
  README.md
```

## 資料欄位模板

第一版建議使用固定欄位，方便程式解析與後續擴充：

```text
id
name
group
subtitle
keywords
category
summary
detail
guidance
note
image
sort_order
is_active
```

欄位用途：

- `id`：唯一代碼，用於 hash 連結，例如 `#card=item-001`。
- `name`：項目名稱。
- `group`：所屬群組，例如天使、品牌、作者、系列、地區。
- `subtitle`：短句或主題。
- `keywords`：逗號分隔關鍵字，用於搜尋與標籤。
- `category`：分類篩選用。
- `summary`：主要摘要。
- `detail`：完整說明。
- `guidance`：行動建議、使用方式或延伸說明。
- `note`：備註、肯定語、提醒或補充文字。
- `image`：本機圖片路徑，例如 `assets/cards/item-001.jpg`。
- `sort_order`：排序數字。
- `is_active`：`TRUE` 才顯示。

依專案可將欄位名稱改成更貼近內容的語意，例如天使牌可使用 `angel/message/affirmation`。

## 前端功能規格

必要功能：

- 首頁顯示全部啟用項目。
- 搜尋可比對 `name`、`group`、`keywords`、`category`、`summary`、`detail`。
- 分類可複選。
- 點擊卡片開啟詳情彈窗。
- 詳情彈窗包含圖片、標題、分類、摘要、完整說明與補充文字。
- 隨機抽一張或隨機挑選一筆資料。
- 圖片不存在時使用 placeholder。
- 支援 hash 連結，例如 `#card=item-001`。
- 手機版 RWD：卡片雙欄或單欄、工具列堆疊、詳情彈窗全寬。

建議互動：

- Header 固定或 sticky。
- 搜尋與分類列在 scroll down 時維持可操作。
- 卡片 hover 有輕微位移或背光。
- 詳情彈窗由下往上滑入，關閉時反向滑出。
- 支援 `Escape` 關閉彈窗。
- 支援 `prefers-reduced-motion: reduce`。

## 視覺與字型

可使用 Google Fonts，但建議非阻塞載入，避免本機或慢網路時畫面卡住：

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@200..900&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@200..900&display=swap" rel="stylesheet"></noscript>
```

CSS 字型變數範例：

```css
:root {
  --font-serif-tc: "Noto Serif TC", Georgia, "Times New Roman", "PingFang TC", "Microsoft JhengHei", serif;
}

body {
  font-family: var(--font-serif-tc);
}
```

## CSV Parser 要求

CSV parser 需支援：

- quoted 欄位。
- 欄位內逗號。
- 欄位內換行。
- 空欄位。
- Windows 與 Unix 換行。

資料載入後需正規化：

- 移除 `is_active` 非 `TRUE` 的資料。
- 補預設圖片 `assets/placeholder-card.svg`。
- 將 `keywords` 拆成陣列。
- 將 `sort_order` 轉為數字排序。
- 空白欄位補空字串。

## 本機與 Google Sheet 資料流

推薦流程：

1. Google Sheet 維護內容。
2. 發布為 CSV。
3. 開發時可貼上 CSV URL。
4. 交付純本機版時，把 CSV 內嵌進 `standalone.html`。
5. 若外部 CSV 失效，網站仍可使用內建資料。

純本機交付版建議直接內嵌 CSV，避免 `file://` 下 `fetch()` 被瀏覽器限制。

## package scripts 建議

```json
{
  "scripts": {
    "sync:data": "node scripts/generate-local-csv.mjs",
    "build:standalone": "node scripts/generate-standalone.mjs",
    "test": "npm run sync:data && npm run build:standalone && node --test tests/*.test.mjs"
  }
}
```

如果同時保留 React/Vite 開發版，可額外加入：

```json
{
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "npm run sync:data && npm run build:standalone && vite build",
    "preview": "vite preview --host 127.0.0.1"
  }
}
```

## 測試清單

最低測試：

- CSV parser 支援 quoted comma 與 quoted newline。
- `is_active=FALSE` 不顯示。
- `sort_order` 正確排序。
- 搜尋可比對名稱、群組、關鍵字、摘要與詳情。
- 分類篩選可正確套用。
- `#card=<id>` 可直接開啟詳情。
- 缺圖時 fallback 到 placeholder。
- `standalone.html` 不依賴 localhost。
- `standalone.html` 內嵌資料。
- 指定 UI 文案與關鍵樣式存在。

人工驗證：

- 直接用 `file://` 開啟 `standalone.html`。
- 搜尋與分類可操作。
- 隨機按鈕可開啟項目。
- 卡片詳情可開啟與關閉。
- 桌面與手機尺寸沒有水平溢出。
- Console 沒有錯誤。

## 瘦身策略

開發完成後可安全刪除：

```text
node_modules/
dist/
.DS_Store
```

保留 `package-lock.json` 後，未來可用以下指令還原開發環境：

```bash
npm install
```

交付純本機版時，確認使用者至少擁有：

```text
standalone.html
assets/
data/
README.md
```

## 新專案套用步驟

1. 複製此模板結構。
2. 決定資料欄位命名。
3. 建立 `data/sample-items.csv`。
4. 準備 `assets/placeholder-card.svg`。
5. 將圖片放入 `assets/cards/`。
6. 實作或複用 CSV parser 與 normalize function。
7. 實作搜尋、分類、詳情彈窗、隨機抽取。
8. 實作 `generate-standalone.mjs`，把 CSV 內嵌進單一 HTML。
9. 撰寫測試。
10. 執行 `npm run build:standalone` 與 `npm test`。
11. 刪除可重建檔案進行瘦身。

## 設計原則

- 資料比框架重要：交付版應優先保證資料可被本機讀取。
- 單檔可用：`standalone.html` 應是主要交付物。
- 圖片可缺席：缺圖時不能讓頁面壞掉。
- 外部資源不阻塞：字型、遠端 CSV 失效時，頁面仍要能開。
- 測試保護格式：CSV 欄位與 standalone 產物都應被測試涵蓋。
