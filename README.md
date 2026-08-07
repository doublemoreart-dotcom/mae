# 本機天使牌靜態網站

這是一個本機優先、零後端的單頁靜態網站，用來查找天使牌資料、查看每張卡的詳情，並提供隨機抽牌入口。卡牌內容以 `data/sample-cards.csv` 為主，打包時會同步內嵌到前端，因此正式版可直接從本機 `dist/index.html` 開啟。

`data/sample-cards.csv` 已放入 Archangel Oracle Cards 的 45 張完整牌名與大天使對應，牌義內容採原創改寫，不逐字搬運參考頁或手冊文字。

## 資料來源與版權處理

- 45 張數量與卡組資訊參考 Aeclectic Tarot 的 Archangel Oracle 卡組資料。
- 完整中英文牌名參考左西購物網商品頁公開目錄。
- 大天使與牌名對應參考 Soul Detective Reference Protocols 中列出的 Archangel Aspects。
- 既有 6 張測驗結果也參考 JuicyEasy 公開測驗頁。
- `message`、`detail`、`guidance`、`affirmation` 均為本專案原創中文整理，不是原卡手冊或網站長文的逐字轉載。

## 開啟方式

現在網站使用 React、Vite 與 Material UI。第一次使用請先安裝依賴：

```bash
cd angel-cards-site
npm install
```

產生本機靜態版：

```bash
npm run build
```

打包後會輸出到 `dist/`。一般使用時直接開啟：

```text
angel-cards-site/dist/index.html
```

開發預覽才需要啟動 dev server：

```bash
npm run dev
```

然後開啟：

```text
http://127.0.0.1:5173
```

## 連接 Google Sheet

1. 建立 Google Sheet，第一列使用以下欄位：

```text
id,name,angel,subtitle,keywords,category,message,detail,guidance,affirmation,image,sort_order,is_active
```

2. 在 Google Sheet 選擇「檔案」→「共用」→「發布到網路」。
3. 發布格式選 CSV。
4. 複製 CSV 連結。
5. 打開 `index.html`，找到：

```js
const GOOGLE_SHEET_CSV_URL = "";
```

6. 將空字串換成你的 CSV 連結。

預設網站直接使用本機內建資料，不會呼叫 Google Sheet。若填入 `GOOGLE_SHEET_CSV_URL`，網站會先嘗試讀取 Google Sheet CSV；若失敗，會自動改用本機內建資料。

## 更新本機資料

1. 編輯 `data/sample-cards.csv`。
2. 執行：

```bash
npm run sync:data
```

3. 若要更新正式本機版，再執行：

```bash
npm run build
```

`sync:data` 會把 CSV 同步成 `src/localCardsCsv.js`，確保沒有本機伺服器時也能顯示完整卡庫。

## 圖片管理

- 原始開發圖片建議放在 `public/assets/cards/`，打包後會輸出到 `dist/assets/cards/`。
- CSV 的 `image` 欄位填相對路徑，例如 `assets/cards/prosperity.jpg`。
- 若圖片不存在或欄位空白，網站會顯示 `assets/placeholder-card.svg`。
- 建議圖片比例接近直式牌卡，例如 720 x 1040。

## 欄位說明

- `id`：唯一代碼，用於分享連結，例如 `#card=prosperity`。
- `name`：牌名。
- `angel`：對應天使。
- `subtitle`：短句或牌面主題。
- `keywords`：逗號分隔關鍵字。
- `category`：分類，例如愛、豐盛、健康、直覺、行動。
- `message`：牌卡主要訊息。
- `detail`：完整解釋。
- `guidance`：可行動建議。
- `affirmation`：肯定語。
- `image`：本機圖片路徑。
- `sort_order`：排序數字。
- `is_active`：填 `TRUE` 才會顯示與被抽到。

## 測試

```bash
cd angel-cards-site
npm test
```

測試涵蓋 CSV quoted 欄位解析、啟用狀態、排序、搜尋、分類、完整 45 張資料、舊連結轉換、CSV 載入與 hash 連結解析。
