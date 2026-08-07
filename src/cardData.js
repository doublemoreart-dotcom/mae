import localSampleCsv from "./localCardsCsv.js";

export const GOOGLE_SHEET_CSV_URL = "";
export const PLACEHOLDER_IMAGE = "assets/placeholder-card.svg";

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
        sort_order: Number.isFinite(sortOrder) ? sortOrder : index + 1,
        is_active: true
      };
    })
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, "zh-Hant"));
}

export function filterCards(cards, query, category) {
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

    const haystack = [
      card.name,
      card.angel,
      card.subtitle,
      card.keywords,
      card.category,
      card.message,
      card.detail,
      card.guidance,
      card.affirmation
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
