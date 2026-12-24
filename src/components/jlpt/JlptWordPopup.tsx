"use client";

import { useEffect, useRef, useState } from "react";
import { useSpeech } from "@/hooks/useSpeech";
import { hasKanji, kanaToRomaji } from "@/lib/kanaToRomaji";

export interface WordLookupResult {
  surface: string;
  japanese_word: string;
  hiragana?: string;
  romaji?: string;
  mongolian_meaning?: string;
  english_meaning?: string;
  jlpt_level?: string;
  audio_url?: string;
  source?: string;
}

interface JlptWordPopupProps {
  word: string | null;
  onClose: () => void;
}

const wordCache = new Map<string, WordLookupResult>();

export default function JlptWordPopup({ word, onClose }: JlptWordPopupProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WordLookupResult | null>(null);
  const { speak, stop } = useSpeech();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stop();
    };
  }, [stop]);

  // Close on Escape key
  useEffect(() => {
    if (!word) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [word, onClose]);

  useEffect(() => {
    if (!word) {
      setResult(null);
      setLoading(false);
      return;
    }

    const clean = word.trim();
    if (!clean) return;

    const cached = wordCache.get(clean);
    if (cached) {
      setResult(cached);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setResult(null);

    (async () => {
      try {
        // 1. Query internal MongoDB dictionary + Jisho/kanjiapi fallback
        const dictRes = await fetch(
          `/api/dictionary?q=${encodeURIComponent(clean)}&exact=true`
        );
        const dictData = dictRes.ok
          ? ((await dictRes.json()) as {
              words?: Array<{
                japanese_word?: string;
                hiragana?: string;
                romaji?: string;
                mongolian_meaning?: string;
                english_meaning?: string;
                jlpt_level?: string;
                audio_url?: string;
                tags?: string[];
              }>;
              externalSource?: string;
            })
          : null;

        const first = dictData?.words?.[0];

        let japanese_word = first?.japanese_word || clean;
        let hiragana = first?.hiragana || (!hasKanji(clean) ? clean : "");
        let romaji =
          first?.romaji || (hiragana && !hasKanji(hiragana) ? kanaToRomaji(hiragana) : "");
        let mongolian_meaning = first?.mongolian_meaning || "";
        let english_meaning = first?.english_meaning || "";
        const jlpt_level = first?.jlpt_level;
        const audio_url = first?.audio_url;
        const source = dictData?.externalSource || (first ? "Толь бичиг" : undefined);

        // 2. Fill in missing Mongolian / English / Romaji via /api/jlpt-help
        const needMn = !mongolian_meaning;
        const needEn = !english_meaning;
        const needRomaji = !romaji;

        if (needMn || needEn || needRomaji) {
          const helpRes = await fetch("/api/jlpt-help", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              stem: japanese_word,
              needMn,
              needEn,
              needRomaji,
            }),
          });
          if (helpRes.ok) {
            const helpData = (await helpRes.json()) as {
              stem?: { mn?: string; en?: string; romaji?: string };
            };
            if (needMn && helpData.stem?.mn) mongolian_meaning = helpData.stem.mn;
            if (needEn && helpData.stem?.en) english_meaning = helpData.stem.en;
            if (needRomaji && helpData.stem?.romaji) romaji = helpData.stem.romaji;
          }
        }

        const finalResult: WordLookupResult = {
          surface: clean,
          japanese_word,
          hiragana: hiragana || undefined,
          romaji: romaji || undefined,
          mongolian_meaning: mongolian_meaning || undefined,
          english_meaning: english_meaning || undefined,
          jlpt_level,
          audio_url,
          source: source || "Орчуулга",
        };

        if (finalResult.mongolian_meaning || finalResult.english_meaning || finalResult.romaji) {
          wordCache.set(clean, finalResult);
        }

        if (!cancelled && mountedRef.current) {
          setResult(finalResult);
        }
      } catch {
        if (!cancelled && mountedRef.current) {
          setResult({
            surface: clean,
            japanese_word: clean,
            romaji: !hasKanji(clean) ? kanaToRomaji(clean) : undefined,
          });
        }
      } finally {
        if (!cancelled && mountedRef.current) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [word]);

  if (!word) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-sm lg:inset-auto lg:top-20 lg:right-5 lg:w-[360px] lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md lg:max-w-none rounded-3xl border border-white/15 bg-[#161c38]/95 lg:backdrop-blur-md p-5 text-white shadow-2xl space-y-3.5 animate-in fade-in slide-in-from-bottom-4 lg:slide-in-from-top-2 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-2xl font-black text-white font-jp">
                {result?.japanese_word || word}
              </span>
              {result?.jlpt_level && (
                <span className="rounded-full bg-indigo-500/30 border border-indigo-400/40 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
                  {result.jlpt_level}
                </span>
              )}
              {result?.source && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                  {result.source}
                </span>
              )}
            </div>

            {(result?.hiragana || result?.romaji) && (
              <div className="mt-1 flex items-center gap-2 flex-wrap text-sm">
                {result.hiragana && result.hiragana !== result.japanese_word && (
                  <span className="text-sky-300 font-jp font-semibold">
                    {result.hiragana}
                  </span>
                )}
                {result.romaji && (
                  <span className="text-violet-300 italic text-xs sm:text-sm">
                    {result.romaji}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                speak(
                  result?.hiragana || result?.japanese_word || word,
                  result?.audio_url || "ja-JP"
                )
              }
              className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500/25 hover:bg-sky-500/40 text-base transition"
              title="Сонсох"
            >
              🔊
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-sm text-slate-200 transition"
              aria-label="Хаах"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Body */}
        {loading ? (
          <div className="py-5 text-center text-sm text-slate-300 animate-pulse">
            🔍 Толь бичгээс хайж байна...
          </div>
        ) : (
          <div className="space-y-2.5 pt-1 border-t border-white/10">
            {result?.mongolian_meaning && (
              <div className="rounded-2xl bg-amber-500/15 border border-amber-400/30 px-3.5 py-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-0.5">
                  🇲🇳 Монгол утга
                </div>
                <div className="text-sm sm:text-base font-semibold text-amber-100 leading-snug">
                  {result.mongolian_meaning}
                </div>
              </div>
            )}

            {result?.english_meaning && (
              <div className="rounded-2xl bg-sky-500/10 border border-sky-400/25 px-3.5 py-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300 mb-0.5">
                  🇬🇧 English
                </div>
                <div className="text-sm text-sky-100 leading-snug">
                  {result.english_meaning}
                </div>
              </div>
            )}

            {!result?.mongolian_meaning && !result?.english_meaning && (
              <div className="text-sm text-slate-400 py-2 text-center">
                Толь бичгээс энэ үгийн утга олдсонгүй.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
