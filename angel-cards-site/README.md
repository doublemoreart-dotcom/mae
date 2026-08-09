# 本機天使牌靜態網站

這是一個本機優先、零後端的單頁靜態網站，用來查找天使牌資料、查看每張卡的詳情，並提供隨機抽牌入口。卡牌內容以 `data/sample-cards.csv` 為主，打包時會同步內嵌到純 HTML，因此可直接從本機開啟，不需要啟動伺服器。

`data/sample-cards.csv` 已放入 Archangel Oracle Cards 的 45 張完整牌名與大天使對應，牌義內容採原創改寫，不逐字搬運參考頁或手冊文字。

## 資料來源與版權處理

- 45 張數量與卡組資訊參考 Aeclectic Tarot 的 Archangel Oracle 卡組資料。
- 完整中英文牌名參考左西購物網商品頁公開目錄。
- 大天使與牌名對應參考 Soul Detective Reference Protocols 中列出的 Archangel Aspects。
- 既有 6 張測驗結果也參考 JuicyEasy 公開測驗頁。
- `message`、`detail`、`guidance`、`affirmation` 均為本專案原創中文整理，不是原卡手冊或網站長文的逐字轉載。

## 開啟方式

平常預覽請直接開啟：

```text
angel-cards-site/standalone.html
```

部署到 GitHub Pages 時會使用同內容的：

```text
angel-cards-site/index.html
```

若要重新產生 `standalone.html` 與 `index.html`：

```bash
cd angel-cards-site
npm run build:standalone
```

## 日常更新流程

最常用流程：

1. 編輯 `data/sample-cards.csv`、`scripts/generate-standalone.mjs` 或主視覺資產。
2. 確認本機畫面：

```bash
npm test
```

3. 推送來源版與部署版：

```bash
npm run publish -- "Update angel card content"
```

`npm run publish` 會依序執行：

- `npm test`
- 若有變更，建立 source commit
- 推送完整本機來源到 GitHub `source` 分支
- 從 `angel-cards-site/` 建立部署樹
- 推送純網站根目錄到 GitHub `main` 分支

部署網址：

```text
https://doublemoreart-dotcom.github.io/mae/
https://dinopeng.com/mae/
```

若只想本機重建，不推 Git：

```bash
npm run build:standalone
```

若需要重新補齊英文欄位與產生 45 張 SVG 主視覺：

```bash
npm run enrich:data
```

`enrich:data` 會更新 `data/sample-cards.csv` 的英文欄位，並重新產生 `assets/card-visuals/*.svg`。

## 更新本機資料

1. 編輯 `data/sample-cards.csv`。
2. 執行：

```bash
npm test
```

`npm test` 會同步 CSV、重建 `standalone.html` 與 `index.html`，並檢查資料、搜尋、分類、hash 連結與純 HTML 輸出。

## 連接 Google Sheet

1. 建立 Google Sheet，第一列使用以下欄位：

```text
id,name,name_en,angel,angel_en,subtitle,subtitle_en,keywords,keywords_en,category,category_en,message,message_en,detail,detail_en,guidance,guidance_en,affirmation,affirmation_en,image,hero_image,sort_order,is_active
```

2. 在 Google Sheet 選擇「檔案」→「共用」→「發布到網路」。
3. 發布格式選 CSV。
4. 複製 CSV 連結。
5. 打開 `scripts/generate-standalone.mjs` 或前端資料載入設定，找到：

```js
const GOOGLE_SHEET_CSV_URL = "";
```

6. 將空字串換成你的 CSV 連結。

預設網站直接使用本機內建資料，不會呼叫 Google Sheet。若填入 `GOOGLE_SHEET_CSV_URL`，網站會先嘗試讀取 Google Sheet CSV；若失敗，會自動改用本機內建資料。

## 圖片管理

- 原始圖片建議放在 `assets/cards/` 或 `public/assets/cards/`。
- CSV 的 `image` 欄位填相對路徑，例如 `assets/cards/prosperity.jpg`。
- 詳情頁主視覺使用 `hero_image` 欄位，例如 `assets/card-visuals/prosperity.svg`。
- 若圖片不存在或欄位空白，網站會顯示 `assets/placeholder-card.svg`。
- 建議圖片比例接近直式牌卡，例如 720 x 1040。

## 欄位說明

- `id`：唯一代碼，用於分享連結，例如 `#card=prosperity`。
- `name`：牌名。
- `name_en`：英文牌名。
- `angel`：對應天使。
- `angel_en`：英文天使名稱。
- `subtitle`：短句或牌面主題。
- `subtitle_en`：英文短句或牌面主題。
- `keywords`：逗號分隔關鍵字。
- `keywords_en`：英文逗號分隔關鍵字。
- `category`：分類，例如愛、豐盛、健康、直覺、行動。
- `category_en`：英文分類。
- `message`：牌卡主要訊息。
- `message_en`：英文主要訊息。
- `detail`：完整解釋。
- `detail_en`：英文完整解釋。
- `guidance`：可行動建議。
- `guidance_en`：英文可行動建議。
- `affirmation`：肯定語。
- `affirmation_en`：英文肯定語。
- `image`：本機圖片路徑。
- `hero_image`：詳情頁主視覺路徑；列表仍使用 `image`。
- `sort_order`：排序數字。
- `is_active`：填 `TRUE` 才會顯示與被抽到。

## 語言切換

- 頁面右上角提供 `中文 / EN` 切換。
- 使用者選擇會存在瀏覽器 `localStorage`。
- 列表、搜尋、分類、詳情文字都會跟著切換。
- 搜尋會同時比對目前語言與另一語言，因此英文模式仍可搜中文，中文模式也可搜英文。

## 測試

```bash
cd angel-cards-site
npm test
```

測試涵蓋 CSV quoted 欄位解析、啟用狀態、排序、搜尋、分類、完整 45 張資料、舊連結轉換、CSV 載入與 hash 連結解析。
