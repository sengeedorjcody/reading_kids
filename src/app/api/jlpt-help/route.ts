import { NextRequest, NextResponse } from "next/server";
import { KANJI_LEVELS, type KanjiItem } from "@/constants/kanjiLevels";

interface HelpPayload {
  stem?: string;
  passage?: string;
  choices?: string[];
  explanation?: string;
  kanjiChars?: string[];
  needMn?: boolean;
  needEn?: boolean;
  needRomaji?: boolean;
  needKanji?: boolean;
}

export interface KanjiMeaningInfo {
  kanji: string;
  mn: string;
  en: string;
  onyomi: string;
  kunyomi: string;
  strokes?: number;
}

interface LangResult {
  translated: string;
  romaji: string;
}

// Local curated kanji map (instant, hand-verified Mongolian meanings)
const LOCAL_KANJI_MAP = new Map<string, KanjiItem>();
for (const lv of KANJI_LEVELS) {
  for (const item of lv.items) {
    if (!LOCAL_KANJI_MAP.has(item.kanji)) {
      LOCAL_KANJI_MAP.set(item.kanji, item);
    }
  }
}

// Simple in-memory caches to avoid redundant upstream calls
const cache = new Map<string, LangResult>();
const kanjiCache = new Map<string, KanjiMeaningInfo>();
const MAX_CACHE = 2000;

async function lookupKanjiMeaning(char: string): Promise<KanjiMeaningInfo | null> {
  const local = LOCAL_KANJI_MAP.get(char);
  if (local) {
    return {
      kanji: local.kanji,
      mn: local.mongolian,
      en: local.english,
      onyomi: local.onyomi,
      kunyomi: local.kunyomi,
      strokes: local.strokes,
    };
  }

  const cached = kanjiCache.get(char);
  if (cached) return cached;

  try {
    const res = await fetch(
      `https://kanjiapi.dev/v1/kanji/${encodeURIComponent(char)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      kanji?: string;
      meanings?: string[];
      on_readings?: string[];
      kun_readings?: string[];
      stroke_count?: number;
    };

    const enList = (data.meanings ?? []).slice(0, 3);
    const en = enList.join(", ");
    const mn = en ? await translateTextToMn(en, "en") : "";

    const info: KanjiMeaningInfo = {
      kanji: char,
      mn,
      en,
      onyomi: (data.on_readings ?? []).slice(0, 3).join(" / "),
      kunyomi: (data.kun_readings ?? []).slice(0, 3).join(" / "),
      strokes: data.stroke_count,
    };
    kanjiCache.set(char, info);
    return info;
  } catch {
    return null;
  }
}

async function translateJa(text: string, tl: "mn" | "en"): Promise<LangResult> {
  const clean = text.trim();
  if (!clean) return { translated: "", romaji: "" };

  const key = `${tl}::${clean}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ja&tl=${tl}&dt=t&dt=rm&q=${encodeURIComponent(clean)}`;

  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return { translated: "", romaji: "" };
    const data = (await res.json()) as unknown[];
    const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];

    const translated = segments
      .map((seg) => (typeof seg?.[0] === "string" ? seg[0] : ""))
      .join("")
      .trim();

    const romaji = segments
      .map((seg) => (typeof seg?.[3] === "string" ? seg[3] : ""))
      .filter(Boolean)
      .join(" ")
      .trim();

    const result = { translated, romaji };
    if (cache.size >= MAX_CACHE) {
      const firstKey = cache.keys().next().value;
      if (firstKey) cache.delete(firstKey);
    }
    cache.set(key, result);
    return result;
  } catch {
    return { translated: "", romaji: "" };
  }
}

async function translateChoices(
  choices: string[],
  tl: "mn" | "en"
): Promise<{ translated: string[]; romaji: string[] }> {
  if (!choices.length) return { translated: [], romaji: [] };
  // Translate each choice in parallel (usually 4 short strings, cached individually)
  const results = await Promise.all(choices.map((c) => translateJa(c, tl)));
  return {
    translated: results.map((r) => r.translated),
    romaji: results.map((r) => r.romaji),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as HelpPayload;
    const stem = typeof body.stem === "string" ? body.stem.slice(0, 500) : "";
    const passage = typeof body.passage === "string" ? body.passage.slice(0, 2000) : "";
    const choices = Array.isArray(body.choices)
      ? body.choices.slice(0, 6).map((c) => String(c).slice(0, 200))
      : [];
    const explanation = typeof body.explanation === "string" ? body.explanation.slice(0, 600) : "";

    const kanjiChars = Array.isArray(body.kanjiChars)
      ? body.kanjiChars
          .map((c) => String(c).trim())
          .filter((c) => /^[\u4e00-\u9faf]$/.test(c))
          .slice(0, 8)
      : [];

    const needMn = Boolean(body.needMn);
    const needEn = Boolean(body.needEn);
    const needRomaji = Boolean(body.needRomaji);
    const needKanji = Boolean(body.needKanji) && kanjiChars.length > 0;

    if (!needMn && !needEn && !needRomaji && !needKanji) {
      return NextResponse.json({});
    }

    // If only romaji is requested, use `en` target (same Japanese romaji output)
    const fetchEn = needEn || (needRomaji && !needMn);

    const [
      stemMnRes,
      stemEnRes,
      passageMnRes,
      passageEnRes,
      choicesMnRes,
      choicesEnRes,
      expMnRes,
      kanjiInfoRaw,
    ] = await Promise.all([
      needMn && stem ? translateJa(stem, "mn") : null,
      fetchEn && stem ? translateJa(stem, "en") : null,
      needMn && passage ? translateJa(passage, "mn") : null,
      fetchEn && passage ? translateJa(passage, "en") : null,
      needMn && choices.length ? translateChoices(choices, "mn") : null,
      fetchEn && choices.length ? translateChoices(choices, "en") : null,
      needMn && explanation ? translateTextToMn(explanation) : null,
      needKanji ? Promise.all(kanjiChars.map((ch) => lookupKanjiMeaning(ch))) : null,
    ]);

    const kanjiInfo = kanjiInfoRaw
      ? kanjiInfoRaw.filter((k): k is KanjiMeaningInfo => Boolean(k))
      : undefined;

    return NextResponse.json({
      stem:
        needMn || needEn || needRomaji
          ? {
              mn: needMn ? stemMnRes?.translated ?? "" : undefined,
              en: needEn ? stemEnRes?.translated ?? "" : undefined,
              romaji: needRomaji ? stemEnRes?.romaji || stemMnRes?.romaji || "" : undefined,
            }
          : undefined,
      passage:
        passage && (needMn || needEn || needRomaji)
          ? {
              mn: needMn ? passageMnRes?.translated ?? "" : undefined,
              en: needEn ? passageEnRes?.translated ?? "" : undefined,
              romaji: needRomaji ? passageEnRes?.romaji || passageMnRes?.romaji || "" : undefined,
            }
          : undefined,
      choices:
        choices.length && (needMn || needEn || needRomaji)
          ? {
              mn: needMn ? choicesMnRes?.translated ?? [] : undefined,
              en: needEn ? choicesEnRes?.translated ?? [] : undefined,
              romaji: needRomaji ? choicesEnRes?.romaji || choicesMnRes?.romaji || [] : undefined,
            }
          : undefined,
      explanationMn: needMn && expMnRes ? expMnRes : undefined,
      kanjiInfo,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch help" }, { status: 500 });
  }
}

async function translateTextToMn(text: string, sl: "auto" | "en" = "auto"): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";
  const key = `${sl}-mn::${clean}`;
  const hit = cache.get(key);
  if (hit) return hit.translated;

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=mn&dt=t&q=${encodeURIComponent(clean)}`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return "";
    const data = (await res.json()) as unknown[];
    const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
    const translated = segments
      .map((seg) => (typeof seg?.[0] === "string" ? seg[0] : ""))
      .join("")
      .trim();
    cache.set(key, { translated, romaji: "" });
    return translated;
  } catch {
    return "";
  }
}
