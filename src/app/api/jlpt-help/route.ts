import { NextRequest, NextResponse } from "next/server";

interface HelpPayload {
  stem?: string;
  passage?: string;
  choices?: string[];
  explanation?: string;
  needMn?: boolean;
  needEn?: boolean;
  needRomaji?: boolean;
}

interface LangResult {
  translated: string;
  romaji: string;
}

// Simple in-memory LRU-ish cache to avoid redundant upstream calls
const cache = new Map<string, LangResult>();
const MAX_CACHE = 2000;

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

    const needMn = Boolean(body.needMn);
    const needEn = Boolean(body.needEn);
    const needRomaji = Boolean(body.needRomaji);

    if (!needMn && !needEn && !needRomaji) {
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
    ] = await Promise.all([
      needMn && stem ? translateJa(stem, "mn") : null,
      fetchEn && stem ? translateJa(stem, "en") : null,
      needMn && passage ? translateJa(passage, "mn") : null,
      fetchEn && passage ? translateJa(passage, "en") : null,
      needMn && choices.length ? translateChoices(choices, "mn") : null,
      fetchEn && choices.length ? translateChoices(choices, "en") : null,
      needMn && explanation ? translateTextToMn(explanation) : null,
    ]);

    return NextResponse.json({
      stem: {
        mn: needMn ? stemMnRes?.translated ?? "" : undefined,
        en: needEn ? stemEnRes?.translated ?? "" : undefined,
        romaji: needRomaji ? stemEnRes?.romaji || stemMnRes?.romaji || "" : undefined,
      },
      passage: passage
        ? {
            mn: needMn ? passageMnRes?.translated ?? "" : undefined,
            en: needEn ? passageEnRes?.translated ?? "" : undefined,
            romaji: needRomaji ? passageEnRes?.romaji || passageMnRes?.romaji || "" : undefined,
          }
        : undefined,
      choices: choices.length
        ? {
            mn: needMn ? choicesMnRes?.translated ?? [] : undefined,
            en: needEn ? choicesEnRes?.translated ?? [] : undefined,
            romaji: needRomaji ? choicesEnRes?.romaji || choicesMnRes?.romaji || [] : undefined,
          }
        : undefined,
      explanationMn: needMn && expMnRes ? expMnRes : undefined,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch help" }, { status: 500 });
  }
}

async function translateTextToMn(text: string): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";
  const key = `auto-mn::${clean}`;
  const hit = cache.get(key);
  if (hit) return hit.translated;

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=mn&dt=t&q=${encodeURIComponent(clean)}`;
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
