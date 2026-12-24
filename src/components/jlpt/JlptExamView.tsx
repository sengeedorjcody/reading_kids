"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  JLPT_CATEGORY_META,
  type JlptQuestion,
} from "@/types/jlpt";
import { useSpeech } from "@/hooks/useSpeech";
import QuitDialog, { useBackGuard } from "@/components/QuitDialog";
import { getGrammarGuideMn } from "@/lib/jlptGrammarGuide";
import { isPunctuationToken, tokenizeBellaLine } from "@/lib/bellaTokenizer";
import JlptAudioPlayer from "./JlptAudioPlayer";
import JlptWordPopup from "./JlptWordPopup";

export type ExamStyle = "practice" | "exam";

interface JlptExamViewProps {
  title: string;
  examStyle: ExamStyle;
  durationSec?: number;
  questions: JlptQuestion[];
  onFinish: (result: {
    answers: Record<string, number>;
    elapsedSec: number;
  }) => void;
  onQuit: () => void;
}

const CHOICE_NUMS = ["1", "2", "3", "4"];

const LISTENING_MONDAI_LABELS: Record<number, string> = {
  1: "問題1・課題理解 (Даалгавар ойлгох)",
  2: "問題2・ポイント理解 (Гол санаа ойлгох)",
  3: "問題3・発話表現 (Тохирох хэллэг)",
  4: "問題4・即時応答 (Шууд хариулт)",
};

function fmtTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "");
}

/** Renders a Japanese string with every word tappable for dictionary lookup. */
function TappableLine({
  text,
  onWordClick,
  underlined = false,
}: {
  text: string;
  onWordClick: (word: string) => void;
  underlined?: boolean;
}) {
  const tokens = useMemo(() => tokenizeBellaLine(text), [text]);
  return (
    <>
      {tokens.map((tok, i) => {
        if (isPunctuationToken(tok) || /^[（()）\s　★＿_]+$/.test(tok)) {
          return <span key={i}>{tok}</span>;
        }
        return (
          <span
            key={i}
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onWordClick(tok);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onWordClick(tok);
              }
            }}
            className={
              underlined
                ? "underline decoration-amber-400 decoration-2 underline-offset-4 font-bold text-amber-200 px-0.5 cursor-pointer rounded hover:bg-amber-400/20 active:bg-amber-400/30 transition"
                : "cursor-pointer rounded px-0.5 hover:bg-sky-400/20 hover:text-sky-200 active:bg-sky-400/30 transition"
            }
          >
            {tok}
          </span>
        );
      })}
    </>
  );
}

/** Safely renders <u>...</u> tags in question stems with tap-to-lookup dictionary words */
function StemText({
  html,
  onWordClick,
}: {
  html: string;
  onWordClick: (word: string) => void;
}) {
  const parts = useMemo(() => {
    const tokens: Array<{ text: string; underlined: boolean }> = [];
    const regex = /<u>([\s\S]*?)<\/u>/gi;
    let lastIdx = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(html)) !== null) {
      if (match.index > lastIdx) {
        tokens.push({ text: stripHtml(html.slice(lastIdx, match.index)), underlined: false });
      }
      tokens.push({ text: stripHtml(match[1]), underlined: true });
      lastIdx = regex.lastIndex;
    }
    if (lastIdx < html.length) {
      tokens.push({ text: stripHtml(html.slice(lastIdx)), underlined: false });
    }
    return tokens;
  }, [html]);

  return (
    <span>
      {parts.map((p, i) => (
        <TappableLine
          key={i}
          text={p.text}
          underlined={p.underlined}
          onWordClick={onWordClick}
        />
      ))}
    </span>
  );
}

interface KanjiMeaningInfo {
  kanji: string;
  mn: string;
  en: string;
  onyomi: string;
  kunyomi: string;
  strokes?: number;
}

interface JlptHelpData {
  stem?: { mn?: string; en?: string; romaji?: string };
  passage?: { mn?: string; en?: string; romaji?: string };
  choices?: { mn?: string[]; en?: string[]; romaji?: string[] };
  explanationMn?: string;
  kanjiInfo?: KanjiMeaningInfo[];
}

/** Extract unique kanji characters from a question stem, prioritizing underlined <u>...</u> kanji first. */
function extractQuestionKanji(stemHtml: string): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  const pushKanji = (text: string) => {
    for (const ch of text) {
      if (/[\u4e00-\u9faf]/.test(ch) && !seen.has(ch)) {
        seen.add(ch);
        ordered.push(ch);
      }
    }
  };
  const uRegex = /<u>([\s\S]*?)<\/u>/gi;
  let m: RegExpExecArray | null;
  while ((m = uRegex.exec(stemHtml)) !== null) {
    pushKanji(stripHtml(m[1]));
  }
  pushKanji(stripHtml(stemHtml));
  return ordered.slice(0, 8);
}

const HELP_PREFS_KEY = "jlptHelpPrefs.v1";

export default function JlptExamView({
  title,
  examStyle,
  durationSec,
  questions,
  onFinish,
  onQuit,
}: JlptExamViewProps) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Set<string>>(() => new Set());
  const [navOpen, setNavOpen] = useState(false);
  const [quitOpen, setQuitOpen] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Help / translation toggles (MN, EN, Romaji, Hint)
  const [showMn, setShowMn] = useState(false);
  const [showEn, setShowEn] = useState(false);
  const [showRomaji, setShowRomaji] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [helpLoading, setHelpLoading] = useState(false);
  const [helpData, setHelpData] = useState<JlptHelpData | null>(null);
  const helpCacheRef = useRef<Map<string, JlptHelpData>>(new Map());

  const startedAt = useRef(Date.now());
  const finishedRef = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const { speak, stop } = useSpeech();

  const q = questions[idx];
  const catMeta = JLPT_CATEGORY_META[q.category];
  const selected = answers[q.id];
  const isAnswered = selected !== undefined;
  const isPracticeRevealed = examStyle === "practice" && isAnswered;
  const grammarGuide = useMemo(() => getGrammarGuideMn(q), [q]);
  const [revealFullRule, setRevealFullRule] = useState(false);
  const [lookupWord, setLookupWord] = useState<string | null>(null);

  useEffect(() => {
    setRevealFullRule(false);
    setLookupWord(null);
  }, [idx]);

  useBackGuard(true, () => setQuitOpen(true));

  // Load saved MN / EN / Romaji preferences
  useEffect(() => {
    try {
      const raw = localStorage.getItem(HELP_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { mn?: boolean; en?: boolean; romaji?: boolean };
        if (typeof parsed.mn === "boolean") setShowMn(parsed.mn);
        if (typeof parsed.en === "boolean") setShowEn(parsed.en);
        if (typeof parsed.romaji === "boolean") setShowRomaji(parsed.romaji);
      }
    } catch {
      /* ignore */
    }
    setPrefsLoaded(true);
  }, []);

  useEffect(() => {
    if (!prefsLoaded) return;
    try {
      localStorage.setItem(
        HELP_PREFS_KEY,
        JSON.stringify({ mn: showMn, en: showEn, romaji: showRomaji })
      );
    } catch {
      /* ignore */
    }
  }, [prefsLoaded, showMn, showEn, showRomaji]);

  // Reset per-question hint when switching questions
  useEffect(() => {
    setShowHint(false);
  }, [idx]);

  // Fetch MN / EN / Romaji / Kanji meanings on demand and cache per question
  useEffect(() => {
    const kanjiChars = extractQuestionKanji(q.stemHtml);
    const wantKanji = showHint && kanjiChars.length > 0;
    const needAny = showMn || showEn || showRomaji || wantKanji;
    if (!needAny) {
      setHelpData(helpCacheRef.current.get(q.id) ?? null);
      setHelpLoading(false);
      return;
    }

    const cached = helpCacheRef.current.get(q.id);
    const hasMn = !showMn || Boolean(cached?.stem?.mn);
    const hasEn = !showEn || Boolean(cached?.stem?.en);
    const hasRomaji = !showRomaji || Boolean(cached?.stem?.romaji);
    const hasKanji = !wantKanji || Boolean(cached?.kanjiInfo?.length);

    if (cached && hasMn && hasEn && hasRomaji && hasKanji) {
      setHelpData(cached);
      setHelpLoading(false);
      return;
    }

    let cancelled = false;
    setHelpLoading(true);
    fetch("/api/jlpt-help", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stem: stripHtml(q.stemHtml),
        passage: q.passageText,
        choices: q.choices,
        explanation: q.explanation,
        kanjiChars: wantKanji && !hasKanji ? kanjiChars : undefined,
        needMn: showMn && !hasMn,
        needEn: showEn && !hasEn,
        needRomaji: showRomaji && !hasRomaji,
        needKanji: wantKanji && !hasKanji,
      }),
    })
      .then((res) => (res.ok ? (res.json() as Promise<JlptHelpData>) : null))
      .then((incoming) => {
        if (cancelled || !incoming) return;
        const prev = helpCacheRef.current.get(q.id) ?? {};
        const merged: JlptHelpData = {
          stem:
            prev.stem || incoming.stem
              ? { ...prev.stem, ...incoming.stem }
              : undefined,
          passage:
            prev.passage || incoming.passage
              ? { ...prev.passage, ...incoming.passage }
              : undefined,
          choices:
            prev.choices || incoming.choices
              ? { ...prev.choices, ...incoming.choices }
              : undefined,
          explanationMn: incoming.explanationMn ?? prev.explanationMn,
          kanjiInfo: incoming.kanjiInfo ?? prev.kanjiInfo,
        };
        helpCacheRef.current.set(q.id, merged);
        setHelpData(merged);
      })
      .catch(() => {
        /* ignore translation errors */
      })
      .finally(() => {
        if (!cancelled) setHelpLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    q.id,
    q.stemHtml,
    q.passageText,
    q.choices,
    q.explanation,
    showMn,
    showEn,
    showRomaji,
    showHint,
  ]);

  const submitNow = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    stop();
    const elapsedSec = Math.floor((Date.now() - startedAt.current) / 1000);
    onFinish({ answers: answersRef.current, elapsedSec });
  }, [onFinish, stop]);

  // Timer tick
  useEffect(() => {
    const t = setInterval(() => {
      const sec = Math.floor((Date.now() - startedAt.current) / 1000);
      setElapsed(sec);
      if (examStyle === "exam" && durationSec && sec >= durationSec) {
        submitNow();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [examStyle, durationSec, submitNow]);

  // Stop speech when switching questions
  useEffect(() => {
    stop();
  }, [idx, stop]);

  const handleChoose = useCallback(
    (choiceIdx: number) => {
      if (examStyle === "practice" && answers[q.id] !== undefined) return;
      setAnswers((prev) => ({ ...prev, [q.id]: choiceIdx }));
    },
    [answers, examStyle, q.id]
  );

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (quitOpen || confirmSubmit) return;
      if (e.key >= "1" && e.key <= "4") {
        const cIdx = Number(e.key) - 1;
        if (cIdx < q.choices.length) handleChoose(cIdx);
      } else if (e.key === "ArrowRight") {
        setIdx((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setIdx((i) => Math.max(0, i - 1));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleChoose, q.choices.length, questions.length, quitOpen, confirmSubmit]);

  function toggleFlag() {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(q.id)) next.delete(q.id);
      else next.add(q.id);
      return next;
    });
  }

  const answeredCount = Object.keys(answers).length;
  const remainingSec = durationSec ? Math.max(0, durationSec - elapsed) : null;
  const isLowTime = remainingSec !== null && remainingSec <= 120;

  return (
    <div className="min-h-screen pb-28 text-white">
      {/* Sticky Top Header */}
      <div className="sticky top-0 z-30 border-b border-white/10 bg-[#141932]/90 backdrop-blur-md">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setQuitOpen(true)}
            className="rounded-xl bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-slate-200 transition"
          >
            ✕ Гарах
          </button>

          <div className="min-w-0 text-center flex-1">
            <div className="text-xs font-bold text-white truncate">{title}</div>
            <div className="text-[11px] text-slate-400">
              {answeredCount}/{questions.length} хариулсан
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`rounded-xl px-2.5 py-1 text-xs font-mono font-bold ${
                isLowTime
                  ? "bg-rose-500/30 text-rose-200 animate-pulse"
                  : "bg-white/10 text-slate-200"
              }`}
            >
              ⏱ {examStyle === "exam" && remainingSec !== null ? fmtTime(remainingSec) : fmtTime(elapsed)}
            </div>

            <button
              type="button"
              onClick={() => setNavOpen((v) => !v)}
              className="rounded-xl bg-indigo-500/30 hover:bg-indigo-500/50 border border-indigo-400/30 px-2.5 py-1 text-xs font-semibold text-indigo-200 transition"
            >
              {idx + 1}/{questions.length} ▾
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-white/5">
          <div
            className="h-full bg-gradient-to-r from-sky-400 to-indigo-400 transition-all duration-300"
            style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Collapsible Question Navigator */}
        {navOpen && (
          <div className="mx-auto max-w-3xl px-4 py-3 border-t border-white/10 bg-[#10142a]/95">
            <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5 max-h-48 overflow-y-auto">
              {questions.map((item, i) => {
                const ans = answers[item.id];
                const isCurr = i === idx;
                const isFlag = flagged.has(item.id);
                let cls = "bg-white/10 text-slate-300 hover:bg-white/20";
                if (ans !== undefined) {
                  if (examStyle === "practice") {
                    cls =
                      ans === item.correctIndex
                        ? "bg-emerald-500/40 text-emerald-100 border border-emerald-400/50"
                        : "bg-rose-500/40 text-rose-100 border border-rose-400/50";
                  } else {
                    cls = "bg-sky-500/40 text-white border border-sky-400/50";
                  }
                }
                if (isCurr) cls += " ring-2 ring-amber-400";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIdx(i);
                      setNavOpen(false);
                    }}
                    className={`relative h-8 rounded-lg text-xs font-bold transition ${cls}`}
                  >
                    {i + 1}
                    {isFlag && (
                      <span className="absolute -top-1 -right-1 text-[9px]">🚩</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Question Area */}
      <div className="mx-auto max-w-3xl px-4 pt-5 space-y-4">
        {/* Category & Mondai Badges */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${catMeta.bg} px-3 py-1 text-xs font-bold text-white shadow`}
            >
              <span>{catMeta.icon}</span>
              <span>
                {q.level} {catMeta.ja} ({catMeta.mn})
              </span>
            </span>

            {q.category === "choukai" && q.mondai && LISTENING_MONDAI_LABELS[q.mondai] && (
              <span className="rounded-full bg-sky-500/20 border border-sky-400/30 px-2.5 py-1 text-[11px] font-medium text-sky-200">
                {LISTENING_MONDAI_LABELS[q.mondai]}
              </span>
            )}

            {q.passageLabel && (
              <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-1 text-[11px] font-medium text-emerald-200">
                {q.passageLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={toggleFlag}
            className={`rounded-xl px-2.5 py-1 text-xs font-semibold transition ${
              flagged.has(q.id)
                ? "bg-amber-500/30 text-amber-200 border border-amber-400/40"
                : "bg-white/5 text-slate-400 hover:bg-white/10"
            }`}
          >
            {flagged.has(q.id) ? "🚩 Тэмдэглэсэн" : "🏳 Тэмдэглэх"}
          </button>
        </div>

        {/* Study Help Bar: Тусламж / MN / EN / Romaji */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowMn((v) => !v)}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-bold border transition ${
              showMn
                ? "bg-amber-500/25 border-amber-400/60 text-amber-200"
                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
            }`}
          >
            🇲🇳 Монгол
          </button>
          <button
            type="button"
            onClick={() => setShowEn((v) => !v)}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-bold border transition ${
              showEn
                ? "bg-sky-500/25 border-sky-400/60 text-sky-200"
                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
            }`}
          >
            🇬🇧 English
          </button>
          <button
            type="button"
            onClick={() => setShowRomaji((v) => !v)}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-bold border transition ${
              showRomaji
                ? "bg-violet-500/25 border-violet-400/60 text-violet-200"
                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
            }`}
          >
            Aa Romaji
          </button>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-bold border transition ${
              showHint
                ? "bg-emerald-500/25 border-emerald-400/60 text-emerald-200"
                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
            }`}
          >
            💡 Тусламж
          </button>
          {helpLoading && (
            <span className="text-[11px] text-slate-400 animate-pulse ml-1">
              Орчуулж байна...
            </span>
          )}
        </div>

        {/* Toggleable Hint / Kanji Meanings & Explanation Card */}
        {showHint && (
          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/35 p-4 text-xs sm:text-sm space-y-3">
            <div className="font-bold text-emerald-300 flex items-center justify-between">
              <span>💡 Тусламж・Ханзны утга</span>
              <button
                type="button"
                onClick={() => setShowHint(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            {/* Kanji Meanings Breakdown */}
            {helpData?.kanjiInfo && helpData.kanjiInfo.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {helpData.kanjiInfo.map((k) => {
                  const hideReading =
                    q.category === "moji" && q.mondai === 1 && !isAnswered;
                  return (
                    <div
                      key={k.kanji}
                      className="flex items-start gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-2.5"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40 text-2xl font-bold text-amber-200 font-jp">
                        {k.kanji}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        {k.mn && (
                          <div className="font-bold text-amber-200 leading-snug">
                            🇲🇳 {k.mn}
                          </div>
                        )}
                        {k.en && (
                          <div className="text-[11px] text-sky-200/90 leading-snug">
                            🇬🇧 {k.en}
                          </div>
                        )}
                        {!hideReading && (k.onyomi || k.kunyomi) && (
                          <div className="text-[11px] text-slate-300 font-jp pt-0.5">
                            {k.onyomi && <span className="mr-2">音: {k.onyomi}</span>}
                            {k.kunyomi && <span>訓: {k.kunyomi}</span>}
                          </div>
                        )}
                        {k.strokes && (
                          <div className="text-[10px] text-slate-400">
                            {k.strokes} зурлага
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {helpLoading && !helpData?.kanjiInfo && (
              <div className="text-xs text-slate-300 animate-pulse">
                Ханзны утга ачааллаж байна...
              </div>
            )}

            {/* Grammar Rule Guide ("Яагаад энэ дүрмийг ашигласан бэ?") */}
            {grammarGuide && (
              <div className="rounded-xl border border-violet-400/35 bg-violet-950/40 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-violet-200">
                    🧩 Яагаад энэ дүрмийг ашигласан бэ?
                  </span>
                  {!isAnswered && !revealFullRule && (
                    <button
                      type="button"
                      onClick={() => setRevealFullRule(true)}
                      className="rounded-lg bg-violet-500/30 hover:bg-violet-500/45 px-2 py-0.5 text-[11px] font-semibold text-violet-100 transition"
                    >
                      Бүтэн тайлбар харах
                    </button>
                  )}
                </div>

                {!isAnswered && !revealFullRule ? (
                  <div className="text-slate-100 leading-relaxed">
                    💡 {grammarGuide.hintMn}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="font-bold text-amber-200 font-jp">
                      {grammarGuide.title}
                    </div>
                    <div className="text-slate-100 leading-relaxed">
                      {grammarGuide.whyMn}
                    </div>
                    {grammarGuide.formation && (
                      <div className="rounded-lg bg-black/30 px-2.5 py-1.5 text-[11px] text-sky-200 font-jp">
                        📐 Загвар: {grammarGuide.formation}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Question Explanation (shown after answering on reading questions, or immediately on other questions) */}
            {q.explanation && !(q.category === "moji" && q.mondai === 1 && !isAnswered) && (
              <div className="pt-2 border-t border-white/10 space-y-1">
                <div className="text-[11px] font-semibold text-emerald-300/90">
                  📝 Тайлбар
                </div>
                <div className="text-slate-100 leading-relaxed">{q.explanation}</div>
                {showMn && helpData?.explanationMn && (
                  <div className="text-amber-200/90 leading-relaxed pt-1">
                    🇲🇳 {helpData.explanationMn}
                  </div>
                )}
              </div>
            )}

            {!q.explanation &&
              !grammarGuide &&
              (!helpData?.kanjiInfo || helpData.kanjiInfo.length === 0) &&
              !helpLoading && (
                <div className="text-slate-300">
                  Энэ асуултад ханз болон нэмэлт тайлбар алга. Дээрх 🇲🇳 Монгол / 🇬🇧 English / Aa Romaji товчоор орчуулгыг харна уу.
                </div>
              )}
          </div>
        )}

        {/* Reading Passage (Dokkai) */}
        {q.passageText && (
          <div className="rounded-2xl border border-emerald-400/25 bg-slate-900/60 p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-emerald-300">
                  📄 Унших эх (本文)
                </span>
                <span className="text-[10px] text-slate-400">
                  • Үг дээр дарж толь бичиг харах
                </span>
              </div>
              <button
                type="button"
                onClick={() => speak(q.passageText!, "ja-JP")}
                className="rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-200 transition"
              >
                🔊 Сонсох
              </button>
            </div>
            <div className="text-base sm:text-[17px] leading-[2] text-slate-100 font-jp space-y-1.5">
              {q.passageText.split("\n").map((line, li) =>
                line.trim() ? (
                  <div key={li}>
                    <TappableLine text={line} onWordClick={setLookupWord} />
                  </div>
                ) : (
                  <div key={li} className="h-2" />
                )
              )}
            </div>
            {(showRomaji || showMn || showEn) && helpData?.passage && (
              <div className="pt-2.5 mt-2 border-t border-white/10 space-y-1.5 text-xs sm:text-sm leading-relaxed">
                {showRomaji && helpData.passage.romaji && (
                  <div className="text-violet-200/90 italic">{helpData.passage.romaji}</div>
                )}
                {showMn && helpData.passage.mn && (
                  <div className="text-amber-200/95">🇲🇳 {helpData.passage.mn}</div>
                )}
                {showEn && helpData.passage.en && (
                  <div className="text-sky-200/90">🇬🇧 {helpData.passage.en}</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Listening Audio Player (Choukai) */}
        {q.category === "choukai" && (
          <JlptAudioPlayer
            audioUrl={q.audioUrl}
            scriptJa={q.scriptJa}
            titleJa={q.titleJa}
            allowTranscript={examStyle === "practice" || isAnswered || showHint}
            onWordClick={setLookupWord}
          />
        )}

        {/* Question Stem */}
        <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="text-lg sm:text-xl font-medium leading-relaxed text-white font-jp">
              <span className="mr-2 inline-block rounded-lg bg-white/10 px-2 py-0.5 text-sm font-bold text-slate-300 align-middle">
                Q{idx + 1}
              </span>
              <StemText html={q.stemHtml} onWordClick={setLookupWord} />
            </div>

            {q.category !== "choukai" && (
              <button
                type="button"
                onClick={() => speak(stripHtml(q.stemHtml), "ja-JP")}
                className="shrink-0 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-base transition"
                title="Уншуулах"
              >
                🔊
              </button>
            )}
          </div>

          {((showRomaji && helpData?.stem?.romaji) ||
            (showMn && helpData?.stem?.mn) ||
            (showEn && helpData?.stem?.en)) && (
            <div className="pt-2 border-t border-white/10 space-y-1 text-xs sm:text-sm leading-snug">
              {showRomaji && helpData?.stem?.romaji && (
                <div className="text-violet-200/90 italic">{helpData.stem.romaji}</div>
              )}
              {showMn && helpData?.stem?.mn && (
                <div className="text-amber-200/95">🇲🇳 {helpData.stem.mn}</div>
              )}
              {showEn && helpData?.stem?.en && (
                <div className="text-sky-200/90">🇬🇧 {helpData.stem.en}</div>
              )}
            </div>
          )}
        </div>

        {/* 4 Choices */}
        <div className="grid grid-cols-1 gap-2.5">
          {q.choices.map((choice, cIdx) => {
            const isSelected = selected === cIdx;
            const isCorrect = cIdx === q.correctIndex;
            const cRomaji = showRomaji ? helpData?.choices?.romaji?.[cIdx] : undefined;
            const cMn = showMn ? helpData?.choices?.mn?.[cIdx] : undefined;
            const cEn = showEn ? helpData?.choices?.en?.[cIdx] : undefined;

            let cardCls =
              "border-white/15 bg-white/[0.05] hover:bg-white/[0.11] text-slate-100";
            let badgeCls = "bg-white/15 text-slate-200";

            if (isPracticeRevealed) {
              if (isCorrect) {
                cardCls =
                  "border-emerald-400 bg-emerald-500/20 text-emerald-50 shadow-lg shadow-emerald-500/10";
                badgeCls = "bg-emerald-500 text-white";
              } else if (isSelected && !isCorrect) {
                cardCls = "border-rose-400 bg-rose-500/20 text-rose-100";
                badgeCls = "bg-rose-500 text-white";
              } else {
                cardCls = "border-white/10 bg-white/[0.02] text-slate-400";
              }
            } else if (isSelected) {
              cardCls =
                "border-sky-400 bg-sky-500/25 text-white shadow-lg shadow-sky-500/15";
              badgeCls = "bg-sky-500 text-white";
            }

            return (
              <button
                key={cIdx}
                type="button"
                onClick={() => handleChoose(cIdx)}
                className={`w-full text-left rounded-2xl border p-4 flex items-center gap-3.5 transition active:scale-[0.99] ${cardCls}`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${badgeCls}`}
                >
                  {isPracticeRevealed && isCorrect
                    ? "✓"
                    : isPracticeRevealed && isSelected && !isCorrect
                    ? "✕"
                    : CHOICE_NUMS[cIdx] ?? cIdx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-base sm:text-lg font-medium font-jp leading-snug">
                    {choice}
                  </div>
                  {(cRomaji || cMn || cEn) && (
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
                      {cRomaji && <span className="text-violet-200/85 italic">{cRomaji}</span>}
                      {cMn && <span className="text-amber-200/90">🇲🇳 {cMn}</span>}
                      {cEn && <span className="text-sky-200/85">🇬🇧 {cEn}</span>}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Practice Mode Explanation Box */}
        {isPracticeRevealed && (
          <div
            className={`rounded-2xl border p-4 text-sm leading-relaxed space-y-2 ${
              selected === q.correctIndex
                ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-100"
                : "border-rose-400/40 bg-rose-950/40 text-rose-100"
            }`}
          >
            <div className="font-bold">
              {selected === q.correctIndex
                ? "✅ Зөв хариуллаа! (正解)"
                : `❌ Буруу. Зөв хариу: ${CHOICE_NUMS[q.correctIndex]}. ${q.choices[q.correctIndex]}`}
            </div>

            {grammarGuide ? (
              <div className="space-y-1.5 pt-1 border-t border-white/10">
                <div className="font-bold text-amber-200 font-jp text-xs sm:text-sm">
                  🧩 {grammarGuide.title}
                </div>
                <div className="text-slate-100 text-xs sm:text-sm leading-relaxed">
                  {grammarGuide.whyMn}
                </div>
                {grammarGuide.formation && (
                  <div className="rounded-lg bg-black/25 px-2.5 py-1.5 text-[11px] text-sky-200 font-jp">
                    📐 Загвар: {grammarGuide.formation}
                  </div>
                )}
              </div>
            ) : (
              q.explanation && (
                <div className="text-slate-200/90 mt-1">{q.explanation}</div>
              )
            )}
          </div>
        )}

        {/* Bottom Prev / Next / Finish Controls */}
        <div className="flex items-center justify-between gap-3 pt-3">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-35 px-4 py-3 text-sm font-bold text-white transition"
          >
            ← Өмнөх
          </button>

          {idx < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="flex-1 max-w-xs rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition"
            >
              Дараагийн асуулт →
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                answeredCount < questions.length
                  ? setConfirmSubmit(true)
                  : submitNow()
              }
              className="flex-1 max-w-xs rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition"
            >
              🏁 Шалгалт дуусгах ({answeredCount}/{questions.length})
            </button>
          )}
        </div>
      </div>

      {/* Quit Confirmation */}
      {quitOpen && (
        <QuitDialog
          onContinue={() => setQuitOpen(false)}
          onRestart={() => {
            setQuitOpen(false);
            setIdx(0);
            setAnswers({});
            setFlagged(new Set());
            startedAt.current = Date.now();
            setElapsed(0);
          }}
          onQuit={() => {
            stop();
            onQuit();
          }}
        />
      )}

      {/* Unanswered Submit Confirmation */}
      {confirmSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#192040] p-6 text-center space-y-4">
            <div className="text-3xl">📝</div>
            <h3 className="text-lg font-bold text-white">
              Шалгалтаа дуусгах уу?
            </h3>
            <p className="text-sm text-slate-300">
              Нийт {questions.length} асуултаас{" "}
              <strong className="text-amber-300">
                {questions.length - answeredCount}
              </strong>{" "}
              асуулт хариулаагүй байна.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="flex-1 rounded-xl bg-white/10 hover:bg-white/20 py-2.5 text-sm font-semibold text-white"
              >
                Буцах
              </button>
              <button
                type="button"
                onClick={submitNow}
                className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 py-2.5 text-sm font-bold text-white"
              >
                Дуусгах
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Word Dictionary Popup */}
      <JlptWordPopup word={lookupWord} onClose={() => setLookupWord(null)} />
    </div>
  );
}
