import localSampleCsv from "./localCardsCsv.js";

export const GOOGLE_SHEET_CSV_URL = "";
export const PLACEHOLDER_IMAGE = "assets/placeholder-card.svg";
export const DEFAULT_HERO_IMAGE = PLACEHOLDER_IMAGE;

export const legacyCardAliases = {
  "ariel-abundance": "prosperity",
  "ariel-courage": "courage",
  "haniel-sensitivity": "sensitivity",
  "chamuel-love": "beloved-one",
  "raphael-healing": "healthy-lifestyle",
  "metatron-children": "indigo-and-crystal-children"
};

export function parseCsv(csvText) {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;
  const text = String(csvText || "").replace(/^\uFEFF/, "");

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"') {
      if (insideQuotes && next === '"') {
        value += '"';
        index += 1;
      } else {
        insideQuotes = !insideQuotes;
      }
      continue;
    }

    if (char === "," && !insideQuotes) {
      row.push(value);
      value = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && next === "\n") {
        index += 1;
      }
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) {
        rows.push(row);
      }
      row = [];
      value = "";
      continue;
    }

    value += char;
  }

  row.push(value);
  if (row.some((cell) => cell.trim() !== "")) {
    rows.push(row);
  }

  if (rows.length === 0) {
    return [];
  }

  const headers = rows[0].map((header) => header.trim());
  return rows.slice(1).map((cells) => {
    const record = {};
    headers.forEach((header, index) => {
      record[header] = (cells[index] || "").trim();
    });
    return record;
  });
}

export function normalizeCards(rows) {
  return rows
    .filter((row) => String(row.is_active || "").trim().toUpperCase() === "TRUE")
    .map((row, index) => {
      const keywords = String(row.keywords || "")
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean);
      const keywordsEn = String(row.keywords_en || row.keywords || "")
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean);
      const sortOrder = Number.parseFloat(row.sort_order);

      return {
        id: row.id || `card-${index + 1}`,
        name: row.name || "未命名牌卡",
        angel: row.angel || "未指定天使",
        subtitle: row.subtitle || "",
        keywords: row.keywords || "",
        keywordList: keywords,
        category: row.category || "未分類",
        message: row.message || "",
        detail: row.detail || "",
        guidance: row.guidance || "",
        affirmation: row.affirmation || "",
        image: row.image || PLACEHOLDER_IMAGE,
        heroImage: row.hero_image || row.image || DEFAULT_HERO_IMAGE,
        translations: {
          zh: {
            name: row.name || "未命名牌卡",
            angel: row.angel || "未指定天使",
            subtitle: row.subtitle || "",
            keywords: row.keywords || "",
            keywordList: keywords,
            category: row.category || "未分類",
            message: row.message || "",
            detail: row.detail || "",
            guidance: row.guidance || "",
            affirmation: row.affirmation || ""
          },
          en: {
            name: row.name_en || row.name || "Untitled Card",
            angel: row.angel_en || row.angel || "Unspecified Angel",
            subtitle: row.subtitle_en || row.subtitle || "",
            keywords: row.keywords_en || row.keywords || "",
            keywordList: keywordsEn.length > 0 ? keywordsEn : keywords,
            category: row.category_en || row.category || "Uncategorized",
            message: row.message_en || row.message || "",
            detail: row.detail_en || row.detail || "",
            guidance: row.guidance_en || row.guidance || "",
            affirmation: row.affirmation_en || row.affirmation || ""
          }
        },
        sort_order: Number.isFinite(sortOrder) ? sortOrder : index + 1,
        is_active: true
      };
    })
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, "zh-Hant"));
}

export function getCardText(card, language = "zh") {
  return card.translations?.[language] || card.translations?.zh || card;
}

export function filterCards(cards, query, category, language = "zh") {
  const normalizedQuery = String(query || "").trim().toLocaleLowerCase();
  const selectedCategory = category || "all";

  return cards.filter((card) => {
    const categoryMatches = selectedCategory === "all" || card.category === selectedCategory;
    if (!categoryMatches) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const localized = getCardText(card, language);
    const fallback = getCardText(card, language === "zh" ? "en" : "zh");
    const haystack = [
      localized.name,
      localized.angel,
      localized.subtitle,
      localized.keywords,
      localized.category,
      localized.message,
      localized.detail,
      localized.guidance,
      localized.affirmation,
      fallback.name,
      fallback.angel,
      fallback.subtitle,
      fallback.keywords,
      fallback.category,
      fallback.message,
      fallback.detail,
      fallback.guidance,
      fallback.affirmation
    ].join(" ").toLocaleLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function cardIdFromHash(hash) {
  const source = String(hash || "");
  const match = source.match(/(?:^#|&)card=([^&]+)/);
  if (!match) {
    return "";
  }

  const cardId = decodeURIComponent(match[1]);
  return legacyCardAliases[cardId] || cardId;
}

export function uniqueCategories(cards) {
  return [...new Set(cards.map((card) => card.category).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "zh-Hant")
  );
}

export function loadLocalCards() {
  return {
    cards: normalizeCards(parseCsv(localSampleCsv)),
    source: "本機內建資料",
    warning: ""
  };
}

export async function loadCards(fetcher = fetch) {
  if (GOOGLE_SHEET_CSV_URL) {
    try {
      const response = await fetcher(GOOGLE_SHEET_CSV_URL, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`);
      }
      return {
        cards: normalizeCards(parseCsv(await response.text())),
        source: "Google Sheet",
        warning: ""
      };
    } catch (error) {
      const localResult = loadLocalCards();
      return {
        ...localResult,
        warning: `Google Sheet 載入失敗，已改用本機內建資料：${error.message}`
      };
    }
  }

  return loadLocalCards();
}
