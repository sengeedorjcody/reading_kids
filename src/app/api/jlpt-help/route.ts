import { NextRequest, NextResponse } from "next/server";
import { KANJI_LEVELS, type KanjiItem } from "@/constants/kanjiLevels";
import { hasKanji, kanaToRomaji } from "@/lib/kanaToRomaji";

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

const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

// Local curated kanji map (instant, hand-verified Mongolian meanings)
const LOCAL_KANJI_MAP = new Map<string, KanjiItem>();
for (const lv of KANJI_LEVELS) {
  for (const item of lv.items) {
    if (!LOCAL_KANJI_MAP.has(item.kanji)) {
      LOCAL_KANJI_MAP.set(item.kanji, item);
    }
  }
}

// Simple in-memory caches (only non-empty successful results are cached!)
const cache = new Map<string, LangResult>();
const kanjiCache = new Map<string, KanjiMeaningInfo>();
const MAX_CACHE = 3000;

function setCache(key: string, val: LangResult) {
  if (!val.translated && !val.romaji) return;
  if (cache.size >= MAX_CACHE) {
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }
  cache.set(key, val);
}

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
      meanings?: string[];
      on_readings?: string[];
      kun_readings?: string[];
      stroke_count?: number;
    };

    const enList = (data.meanings ?? []).slice(0, 3);
    const en = enList.join(", ");
    const mn = en ? await translateGeneric(en, "en", "mn") : "";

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

/** Local kanji-aware Romaji fallback so Romaji is NEVER empty even if Google rate-limits. */
async function buildRomajiFallback(text: string): Promise<string> {
  if (!text.trim()) return "";
  if (!hasKanji(text)) return kanaToRomaji(text);

  // Replace kanji with primary reading from LOCAL_KANJI_MAP / kanjiapi.dev
  let replaced = "";
  for (const ch of text) {
    if (/[\u4e00-\u9faf]/.test(ch)) {
      const info = await lookupKanjiMeaning(ch);
      const primaryReading =
        (info?.kunyomi || info?.onyomi || "")
          .split(/[/／、,]/)[0]
          ?.replace(/[・.\-]/g, "")
          ?.trim() || "";
      replaced += primaryReading ? ` ${primaryReading} ` : ch;
    } else {
      replaced += ch;
    }
  }
  return kanaToRomaji(replaced);
}

/** Tier 1: Google Translate gtx (returns both translation + context-aware romaji). */
async function tryGoogleGtx(
  text: string,
  sl: string,
  tl: string
): Promise<LangResult | null> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=rm&q=${encodeURIComponent(text)}`;
  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: { "User-Agent": BROWSER_UA },
    });
    if (!res.ok) return null;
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

    if (!translated && !romaji) return null;
    return { translated, romaji };
  } catch {
    return null;
  }
}

/** Tier 2: Google clients5 dict-chrome-ex (works even when gtx returns 429). */
async function tryGoogleClients5(
  text: string,
  sl: string,
  tl: string
): Promise<string> {
  const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${sl}&tl=${tl}&q=${encodeURIComponent(text)}`;
  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: { "User-Agent": BROWSER_UA },
    });
    if (!res.ok) return "";
    const data = (await res.json()) as unknown;
    if (Array.isArray(data)) {
      if (typeof data[0] === "string") return data[0].trim();
      if (Array.isArray(data[0]) && typeof data[0][0] === "string") {
        return data[0][0].trim();
      }
    }
    return "";
  } catch {
    return "";
  }
}

/** Tier 3: MyMemory free translation API. */
async function tryMyMemory(text: string, sl: string, tl: string): Promise<string> {
  if (text.length > 480) return "";
  const pair = `${sl === "auto" ? "ja" : sl}|${tl}`;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return "";
    const data = (await res.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    if (data?.responseStatus !== 200) return "";
    const out = (data?.responseData?.translatedText || "").trim();
    if (!out || out.toUpperCase().includes("MYMEMORY WARNING")) return "";
    return out;
  } catch {
    return "";
  }
}

async function translateGeneric(
  text: string,
  sl: "auto" | "en" | "ja",
  tl: "mn" | "en"
): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";
  const key = `${sl}->${tl}::${clean}`;
  const hit = cache.get(key);
  if (hit?.translated) return hit.translated;

  const gtx = await tryGoogleGtx(clean, sl, tl);
  if (gtx?.translated) {
    setCache(key, gtx);
    return gtx.translated;
  }

  const c5 = await tryGoogleClients5(clean, sl, tl);
  if (c5) {
    setCache(key, { translated: c5, romaji: "" });
    return c5;
  }

  const mm = await tryMyMemory(clean, sl, tl);
  if (mm) {
    setCache(key, { translated: mm, romaji: "" });
    return mm;
  }

  return "";
}

async function translateJa(
  text: string,
  tl: "mn" | "en",
  wantRomaji: boolean
): Promise<LangResult> {
  const clean = text.trim();
  if (!clean) return { translated: "", romaji: "" };

  const key = `ja->${tl}::${clean}`;
  const hit = cache.get(key);
  if (hit && hit.translated && (!wantRomaji || hit.romaji)) {
    return hit;
  }

  // 1. Try Google gtx first (gives both translated + context romaji)
  const gtx = await tryGoogleGtx(clean, "ja", tl);
  if (gtx?.translated) {
    const romaji =
      gtx.romaji || (wantRomaji ? await buildRomajiFallback(clean) : "");
    const res = { translated: gtx.translated, romaji };
    setCache(key, res);
    return res;
  }

  // 2. Fallback to clients5 → MyMemory for translation, and local converter for romaji
  let translated = await tryGoogleClients5(clean, "ja", tl);
  if (!translated) {
    translated = await tryMyMemory(clean, "ja", tl);
  }
  const romaji = wantRomaji ? await buildRomajiFallback(clean) : "";
  const res = { translated, romaji };
  if (translated) setCache(key, res);
  return res;
}

/** Batch choices into ONE newline-separated translation call instead of 4 separate HTTP calls. */
async function translateChoicesBatch(
  choices: string[],
  tl: "mn" | "en",
  wantRomaji: boolean
): Promise<{ translated: string[]; romaji: string[] }> {
  if (!choices.length) return { translated: [], romaji: [] };

  // Pure kana choices get instant, 100% accurate local Romaji
  const localRomaji = wantRomaji
    ? await Promise.all(
        choices.map((c) => (!hasKanji(c) ? kanaToRomaji(c) : buildRomajiFallback(c)))
      )
    : [];

  const joined = choices.join("\n");
  const batchRes = await translateJa(joined, tl, wantRomaji);
  const splitTrans = batchRes.translated
    ? batchRes.translated.split("\n").map((s) => s.trim())
    : [];
  const splitRomaji = batchRes.romaji
    ? batchRes.romaji.split("\n").map((s) => s.trim())
    : [];

  const translated =
    splitTrans.length === choices.length
      ? splitTrans
      : await Promise.all(choices.map((c) => translateGeneric(c, "ja", tl)));

  const romaji = wantRomaji
    ? choices.map((c, i) => {
        if (!hasKanji(c)) return localRomaji[i];
        return splitRomaji[i] || localRomaji[i];
      })
    : [];

  return { translated, romaji };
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

    // If ONLY romaji is requested (neither MN nor EN), compute romaji without wasting translation quota
    const onlyRomaji = needRomaji && !needMn && !needEn;

    if (onlyRomaji) {
      const [stemRomaji, passageRomaji, choiceRomaji, kanjiInfoRaw] = await Promise.all([
        stem
          ? (async () => {
              if (!hasKanji(stem)) return kanaToRomaji(stem);
              const gtx = await tryGoogleGtx(stem, "ja", "en");
              return gtx?.romaji || (await buildRomajiFallback(stem));
            })()
          : "",
        passage
          ? (async () => {
              if (!hasKanji(passage)) return kanaToRomaji(passage);
              const gtx = await tryGoogleGtx(passage, "ja", "en");
              return gtx?.romaji || (await buildRomajiFallback(passage));
            })()
          : "",
        choices.length
          ? Promise.all(
              choices.map((c) =>
                !hasKanji(c) ? kanaToRomaji(c) : buildRomajiFallback(c)
              )
            )
          : [],
        needKanji ? Promise.all(kanjiChars.map((ch) => lookupKanjiMeaning(ch))) : null,
      ]);

      return NextResponse.json({
        stem: stemRomaji ? { romaji: stemRomaji } : undefined,
        passage: passage && passageRomaji ? { romaji: passageRomaji } : undefined,
        choices: choices.length ? { romaji: choiceRomaji } : undefined,
        kanjiInfo: kanjiInfoRaw
          ? kanjiInfoRaw.filter((k): k is KanjiMeaningInfo => Boolean(k))
          : undefined,
      });
    }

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
      needMn && stem ? translateJa(stem, "mn", needRomaji && !needEn) : null,
      needEn && stem ? translateJa(stem, "en", needRomaji) : null,
      needMn && passage ? translateJa(passage, "mn", needRomaji && !needEn) : null,
      needEn && passage ? translateJa(passage, "en", needRomaji) : null,
      needMn && choices.length
        ? translateChoicesBatch(choices, "mn", needRomaji && !needEn)
        : null,
      needEn && choices.length
        ? translateChoicesBatch(choices, "en", needRomaji)
        : null,
      needMn && explanation ? translateGeneric(explanation, "auto", "mn") : null,
      needKanji ? Promise.all(kanjiChars.map((ch) => lookupKanjiMeaning(ch))) : null,
    ]);

    const kanjiInfo = kanjiInfoRaw
      ? kanjiInfoRaw.filter((k): k is KanjiMeaningInfo => Boolean(k))
      : undefined;

    const stemRomaji = needRomaji
      ? stemEnRes?.romaji || stemMnRes?.romaji || (await buildRomajiFallback(stem))
      : undefined;

    const passageRomaji =
      passage && needRomaji
        ? passageEnRes?.romaji ||
          passageMnRes?.romaji ||
          (await buildRomajiFallback(passage))
        : undefined;

    const choicesRomaji =
      choices.length && needRomaji
        ? choicesEnRes?.romaji?.length
          ? choicesEnRes.romaji
          : choicesMnRes?.romaji?.length
          ? choicesMnRes.romaji
          : await Promise.all(choices.map((c) => buildRomajiFallback(c)))
        : undefined;

    return NextResponse.json({
      stem: {
        mn: needMn && stemMnRes?.translated ? stemMnRes.translated : undefined,
        en: needEn && stemEnRes?.translated ? stemEnRes.translated : undefined,
        romaji: stemRomaji || undefined,
      },
      passage: passage
        ? {
            mn: needMn && passageMnRes?.translated ? passageMnRes.translated : undefined,
            en: needEn && passageEnRes?.translated ? passageEnRes.translated : undefined,
            romaji: passageRomaji || undefined,
          }
        : undefined,
      choices: choices.length
        ? {
            mn: needMn && choicesMnRes?.translated?.some(Boolean) ? choicesMnRes.translated : undefined,
            en: needEn && choicesEnRes?.translated?.some(Boolean) ? choicesEnRes.translated : undefined,
            romaji: choicesRomaji?.some(Boolean) ? choicesRomaji : undefined,
          }
        : undefined,
      explanationMn: needMn && expMnRes ? expMnRes : undefined,
      kanjiInfo,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch help" }, { status: 500 });
  }
}
