import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import {
  cardIdFromHash,
  filterCards,
  getCardText,
  loadCards,
  loadLocalCards,
  normalizeCards,
  parseCsv
} from "../src/cardData.js";
import localSampleCsv from "../src/localCardsCsv.js";

const FULL_ARCHANGEL_CARD_IDS = [
  "all-is-well",
  "angel-therapy",
  "beloved-one",
  "breathe",
  "brilliant-idea",
  "career-transition",
  "chakra-clearing",
  "clairaudience",
  "claircognizance",
  "clairsentience",
  "clairvoyance",
  "clear-your-space",
  "comfort",
  "compassion",
  "counselor",
  "courage",
  "creative-writing",
  "crystal-clear-intentions",
  "divine-order",
  "gentleness",
  "gifts-from-god",
  "healthy-lifestyle",
  "hello-from-heaven",
  "indigo-and-crystal-children",
  "leadership",
  "life-review",
  "moon-cycles",
  "nurture",
  "outdoors",
  "overcoming-difficulties",
  "passion",
  "patience",
  "peace",
  "prioritize",
  "prosperity",
  "relationship-harmony",
  "remember-who-you-are",
  "sensitivity",
  "spiritual-understanding",
  "spread-your-wings",
  "take-back-your-power",
  "teaching-and-learning",
  "victory",
  "you-are-safe",
  "you-know-what-to-do"
];

test("parseCsv supports quoted commas and new lines", () => {
  const rows = parseCsv('id,name,message\none,"Ariel, Abundance","Line 1\nLine 2"');

  assert.deepEqual(rows, [{ id: "one", name: "Ariel, Abundance", message: "Line 1\nLine 2" }]);
});

test("normalizeCards keeps active cards, fills defaults, and sorts by sort_order", () => {
  const cards = normalizeCards([
    {
      id: "second",
      name: "Second Card",
      angel: "大天使拉斐爾",
      category: "健康",
      image: "",
      sort_order: "20",
      is_active: "TRUE"
    },
    {
      id: "hidden",
      name: "Hidden Card",
      is_active: "FALSE"
    },
    {
      id: "first",
      name: "First Card",
      angel: "大天使亞列爾",
      keywords: "豐盛, 行動",
      category: "豐盛",
      image: "assets/cards/first.jpg",
      sort_order: "1",
      is_active: "TRUE"
    }
  ]);

  assert.equal(cards.length, 2);
  assert.equal(cards[0].id, "first");
  assert.equal(cards[1].id, "second");
  assert.equal(cards[1].image, "assets/placeholder-card.svg");
  assert.deepEqual(cards[0].keywordList, ["豐盛", "行動"]);
  assert.equal(cards[0].heroImage, "assets/cards/first.jpg");
  assert.equal(getCardText(cards[0], "en").name, "First Card");
});

test("filterCards searches card fields and applies category", () => {
  const cards = normalizeCards([
    {
      id: "abundance",
      name: "富足",
      name_en: "Prosperity",
      angel: "大天使亞列爾",
      angel_en: "Archangel Ariel",
      keywords: "豐盛, 機會",
      keywords_en: "abundance, opportunity",
      category: "豐盛",
      category_en: "Abundance",
      message: "張開雙臂接受支持",
      message_en: "Open your arms to support",
      is_active: "TRUE"
    },
    {
      id: "healing",
      name: "療癒",
      angel: "大天使拉斐爾",
      keywords: "健康",
      category: "健康",
      message: "照顧身體",
      is_active: "TRUE"
    }
  ]);

  assert.deepEqual(filterCards(cards, "亞列爾", "all").map((card) => card.id), ["abundance"]);
  assert.deepEqual(filterCards(cards, "Ariel", "all", "en").map((card) => card.id), ["abundance"]);
  assert.deepEqual(filterCards(cards, "支持", "豐盛").map((card) => card.id), ["abundance"]);
  assert.deepEqual(filterCards(cards, "", "健康").map((card) => card.id), ["healing"]);
});

test("cardIdFromHash reads shareable card links", () => {
  assert.equal(cardIdFromHash("#card=prosperity"), "prosperity");
  assert.equal(cardIdFromHash("#card=%E7%99%82%E7%99%92"), "療癒");
  assert.equal(cardIdFromHash("#draw"), "");
});

test("cardIdFromHash maps legacy six-card links to the expanded deck ids", () => {
  assert.equal(cardIdFromHash("#card=ariel-abundance"), "prosperity");
  assert.equal(cardIdFromHash("#card=ariel-courage"), "courage");
  assert.equal(cardIdFromHash("#card=haniel-sensitivity"), "sensitivity");
  assert.equal(cardIdFromHash("#card=chamuel-love"), "beloved-one");
  assert.equal(cardIdFromHash("#card=raphael-healing"), "healthy-lifestyle");
  assert.equal(cardIdFromHash("#card=metatron-children"), "indigo-and-crystal-children");
});

test("sample CSV contains the complete 45-card Archangel Oracle set and no inactive rows", async () => {
  const csv = await readFile(new URL("../data/sample-cards.csv", import.meta.url), "utf8");
  const rows = parseCsv(csv);
  const cards = normalizeCards(rows);

  assert.equal(rows.length, 45);
  assert.equal(rows.every((row) => row.is_active === "TRUE"), true);
  assert.deepEqual(cards.map((card) => card.id), FULL_ARCHANGEL_CARD_IDS);

  assert.equal(cards.find((card) => card.id === "prosperity").angel, "大天使亞列爾");
  assert.equal(getCardText(cards.find((card) => card.id === "prosperity"), "en").name, "Prosperity");
  assert.equal(getCardText(cards.find((card) => card.id === "prosperity"), "en").angel, "Archangel Ariel");
  assert.equal(cards.find((card) => card.id === "prosperity").heroImage, "assets/card-visuals/prosperity.svg");
  assert.equal(cards.find((card) => card.id === "sensitivity").angel, "大天使漢尼爾");
  assert.equal(cards.find((card) => card.id === "prioritize").angel, "大天使麥達昶");
  assert.equal(cards.find((card) => card.id === "take-back-your-power").angel, "大天使拉結爾");
});

test("generated card visuals exist for every active card", async () => {
  const csv = await readFile(new URL("../data/sample-cards.csv", import.meta.url), "utf8");
  const cards = normalizeCards(parseCsv(csv));
  const visuals = await readdir(new URL("../assets/card-visuals/", import.meta.url));

  assert.equal(visuals.filter((file) => file.endsWith(".svg")).length, 45);
  for (const card of cards) {
    const filename = card.heroImage.replace("assets/card-visuals/", "");
    assert.equal(visuals.includes(filename), true);
  }
});

test("generated local CSV module stays synchronized with sample CSV", async () => {
  const csv = await readFile(new URL("../data/sample-cards.csv", import.meta.url), "utf8");

  assert.equal(localSampleCsv, csv);
});

test("loadLocalCards returns the complete deck without fetch", () => {
  const result = loadLocalCards();

  assert.equal(result.cards.length, 45);
  assert.deepEqual(result.cards.map((card) => card.id), FULL_ARCHANGEL_CARD_IDS);
  assert.equal(result.source, "本機內建資料");
  assert.equal(result.warning, "");
});

test("loadCards uses local bundled data when no Google Sheet URL is configured", async () => {
  let fetchCalled = false;
  const result = await loadCards(async () => {
    fetchCalled = true;
    throw new Error("fetch should not be called");
  });

  assert.equal(fetchCalled, false);
  assert.equal(result.cards.length, 45);
  assert.equal(result.source, "本機內建資料");
});

test("standalone HTML is a pure local page with embedded card data", async () => {
  const html = await readFile(new URL("../standalone.html", import.meta.url), "utf8");
  const indexHtml = await readFile(new URL("../index.html", import.meta.url), "utf8");

  assert.match(html, /<title>天使牌卡庫｜純本機版<\/title>/);
  assert.equal(html.includes("document.title = labels.documentTitle"), true);
  assert.equal(html.includes('documentTitle: "Angel Card Library | Local Edition"'), true);
  assert.equal(indexHtml, html);
  assert.equal(html.includes('type="module"'), false);
  assert.equal(html.includes("http://127.0.0.1"), false);
  assert.equal(html.includes("Oatmeal-inspired local oracle library"), true);
  assert.equal(html.includes("Local oracle archive"), true);
  assert.equal(html.includes("https://fonts.googleapis.com"), true);
  assert.equal(html.includes("https://fonts.gstatic.com"), true);
  assert.equal(html.includes("Noto+Serif+TC:wght@200..900"), true);
  assert.equal(html.includes('rel="preload" as="style"'), true);
  assert.equal(html.includes('rel="preload" as="image" href="assets/placeholder-card.svg"'), true);
  assert.equal(html.includes("this.rel='stylesheet'"), true);
  assert.equal(html.includes("<noscript><link"), true);
  assert.equal(html.includes('--font-serif-tc: "Noto Serif TC"'), true);
  assert.equal(html.includes("font-family: var(--font-serif-tc)"), true);
  assert.equal(html.includes("--olive"), true);
  assert.equal(html.includes("--topbar-height"), true);
  assert.equal(html.includes("position: sticky"), true);
  assert.equal(html.includes("syncStickyOffset"), true);
  assert.equal(html.includes('<select id="categorySelect">'), false);
  assert.equal(html.includes('id="copyLinkButton"'), false);
  assert.equal(html.includes('id="modalCopyButton"'), false);
  assert.equal(html.includes("複製此牌連結"), false);
  assert.equal(html.includes("copyLink"), false);
  assert.equal(html.includes('class="multi-select"'), true);
  assert.equal(html.includes('aria-multiselectable="true"'), true);
  assert.equal(html.includes("multi-arrow"), true);
  assert.equal(html.includes("state.selectedCategories"), true);
  assert.equal(html.includes("language-toggle"), true);
  assert.equal(html.includes('data-language="en"'), true);
  assert.equal(html.includes("UI_TEXT"), true);
  assert.equal(html.includes("setLanguage"), true);
  assert.equal(html.includes("localStorage.setItem(\"angelCardsLanguage\""), true);
  assert.equal(html.includes("Angel Card Library"), true);
  assert.equal(html.includes("Draw a card"), true);
  assert.equal(html.includes('id="clearButton"'), false);
  assert.equal(html.includes("隨機抽一張"), true);
  assert.equal(html.includes("洗牌／抽牌"), false);
  assert.equal(html.includes("依照當下感受搜尋、篩選或抽一張牌"), true);
  assert.equal(html.includes("資料可隨時彈性更新"), false);
  assert.equal(html.includes("45 張卡牌、分類篩選、關鍵字搜尋與單張詳情"), false);
  assert.equal(html.includes("同一個純 HTML 檔案"), false);
  assert.equal(html.includes("張完整卡牌"), false);
  assert.equal(html.includes("伺服器需求"), false);
  assert.equal(html.includes("本機內建資料"), false);
  assert.equal(html.includes("hero-panel"), false);
  assert.equal(html.includes("hero-stats"), false);
  assert.equal(html.includes("Copyright © 2026 麥堂主. All rights reserved."), true);
  assert.equal(html.includes("site-footer"), true);
  assert.equal(html.includes("安靜地查找，清楚地回到下一步。"), false);
  assert.match(html, /\.hero-title \{[\s\S]*?font-weight: 400;/);
  assert.match(html, /\.hero-title \{[\s\S]*?max-width: none;[\s\S]*?white-space: nowrap;/);
  assert.match(html, /@media \(max-width: 720px\) \{[\s\S]*?\.hero-title \{[\s\S]*?white-space: normal;/);
  assert.equal(html.includes("grid-template-rows: auto 54px"), true);
  assert.equal(html.includes("field-label"), true);
  assert.equal(html.includes(".multi-option"), true);
  assert.equal(html.includes("font-size: 17px;"), true);
  assert.equal(html.includes("font-weight: 400;"), true);
  assert.equal(html.includes("0 0 34px rgba(215, 187, 114, .34)"), true);
  assert.equal(html.includes("line-height: 1.72"), true);
  assert.equal(html.includes("card-art"), true);
  assert.equal(html.includes("modal-art"), true);
  assert.match(html, /\.modal-art \{[\s\S]*?aspect-ratio: 72 \/ 104;/);
  assert.equal(html.includes("height: 100%;"), true);
  assert.match(html, /\.modal-image \{[\s\S]*?height: auto;/);
  assert.equal(html.includes("card-image-meta"), true);
  assert.equal(html.includes("modalImageMeta"), true);
  assert.equal(html.includes("card.heroImage"), true);
  assert.equal(html.includes("getCardText(card)"), true);
  assert.equal(html.includes('text.angel + " · " + text.category'), true);
  assert.equal(html.includes('button.setAttribute("aria-label", text.name + "，" + cardMeta)'), true);
  assert.equal(html.includes("'<div class=\"card-body\">'"), true);
  assert.equal(html.includes("'<h3 class=\"card-title\">'"), true);
  assert.equal(html.includes("text.keywordList.slice(0, 3)"), true);
  assert.equal(html.includes("card-angel"), false);
  assert.equal(html.includes("left: 50%"), true);
  assert.equal(html.includes("top: 50%"), true);
  assert.equal(html.includes("transform: translate(-50%, -50%)"), true);
  assert.equal(html.includes("font-size: 22px"), true);
  assert.equal(html.includes("@media (max-width: 900px)"), true);
  assert.equal(html.includes("flex-direction: column"), true);
  assert.equal(html.includes("flex: 0 0 auto"), true);
  assert.equal(html.includes("align-self: center"), true);
  assert.equal(html.includes("width: min(52vw, 360px)"), true);
  assert.equal(html.includes("height: min(75vw, 520px)"), true);
  assert.equal(html.includes("width: min(64vw, 260px)"), true);
  assert.equal(html.includes("height: min(92vw, 376px)"), true);
  assert.equal(html.includes("width: min(68vw, 220px)"), true);
  assert.equal(html.includes("height: min(98vw, 318px)"), true);
  assert.equal(html.includes("padding: 16px 16px 92px"), true);
  assert.equal(html.includes("position: sticky"), true);
  assert.equal(html.includes("bottom: 0"), true);
  assert.equal(html.includes("border: 1px solid rgba(216, 203, 184, .72)"), true);
  assert.equal(html.includes("justify-content: center"), true);
  assert.equal(html.includes(".modal.closing"), true);
  assert.equal(html.includes(".modal.active"), true);
  assert.equal(html.includes("transform: translateY(48px)"), true);
  assert.equal(html.includes("cubic-bezier(.2, .8, .2, 1)"), true);
  assert.equal(html.includes("modalCloseTimer"), true);
  assert.equal(html.includes("modalOpenFrame"), true);
  assert.equal(html.includes("requestAnimationFrame"), true);
  assert.equal(html.includes("offsetHeight"), true);
  assert.equal(html.includes("@keyframes modalSlideIn"), true);
  assert.equal(html.includes("@keyframes modalSlideOut"), true);
  assert.equal(html.includes("animation: modalSlideIn"), true);
  assert.equal(html.includes("animation: modalSlideOut"), true);
  assert.equal(html.includes("prefers-reduced-motion: reduce"), true);
  assert.equal(html.includes("例：排名、天使、關鍵字、訊息"), true);
  assert.equal(html.includes("font-weight: 650"), false);
  assert.equal(html.includes("input::placeholder"), true);
  assert.equal(html.includes("all-is-well"), true);
  assert.equal(html.includes("you-know-what-to-do"), true);
});

test("placeholder card image is text-free", async () => {
  const svg = await readFile(new URL("../assets/placeholder-card.svg", import.meta.url), "utf8");

  assert.equal(svg.includes("Angel Card"), false);
  assert.equal(svg.includes("Image Placeholder"), false);
  assert.equal(svg.includes("<text"), false);
  assert.equal(svg.includes("Card background placeholder"), true);
});
