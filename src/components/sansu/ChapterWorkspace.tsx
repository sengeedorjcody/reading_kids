"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSpeech } from "@/hooks/useSpeech";
import {
  getChapterTotalProblems,
  type SansuChapter,
  type SansuProblem,
} from "@/data/sansuChapters";
import { RubyText } from "./RubyText";
import {
  BaseTenBlocks,
  CandyCounter,
  EggCounter,
  PencilChoiceIllustration,
} from "./SansuVisuals";
import { useSansuProgress } from "./useSansuProgress";

type WorkspaceMode = "solve" | "read";

export default function ChapterWorkspace({
  chapter,
}: {
  chapter: SansuChapter;
}) {
  const { speak, stop } = useSpeech();
  const { solvedIds, markSolved, resetChapter } = useSansuProgress();

  const [mode, setMode] = useState<WorkspaceMode>("solve");
  const [showRomaji, setShowRomaji] = useState(true);
  const [showMn, setShowMn] = useState(true);
  const [showEn, setShowEn] = useState(true);
  const [showPlaceHint, setShowPlaceHint] = useState(false);
  const [showReadAnswers, setShowReadAnswers] = useState(false);

  const [wsIdx, setWsIdx] = useState(0);
  const [probIdx, setProbIdx] = useState(0);

  // Per-problem interactive state
  const [blankValues, setBlankValues] = useState<string[]>([]);
  const [activeBlank, setActiveBlank] = useState<number | null>(0);
  const [blankStatus, setBlankStatus] = useState<
    Array<"idle" | "correct" | "wrong">
  >([]);
  const [selectedChoice, setSelectedChoice] = useState<
    "あ" | "い" | "う" | null
  >(null);
  const [feedback, setFeedback] = useState<{
    kind: "correct" | "wrong";
    ja: string;
    romaji?: string;
    mn: string;
    en?: string;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const currentWorksheet = chapter.worksheets[wsIdx] ?? chapter.worksheets[0];
  const currentProblem: SansuProblem =
    currentWorksheet.problems[probIdx] ?? currentWorksheet.problems[0];

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);
  const allProblemIds = useMemo(
    () => chapter.worksheets.flatMap((w) => w.problems.map((p) => p.id)),
    [chapter]
  );
  const totalProblems = getChapterTotalProblems(chapter);
  const solvedCount = allProblemIds.filter((id) => solvedSet.has(id)).length;
  const isCurrentSolved =
    solvedSet.has(currentProblem.id) || feedback?.kind === "correct";

  const speakJa = useCallback(
    (text: string, id?: string) => {
      if (id) setSpeakingId(id);
      speak(text, "ja-JP");
      if (id) {
        window.setTimeout(() => {
          setSpeakingId((curr) => (curr === id ? null : curr));
        }, 1800);
      }
    },
    [speak]
  );

  // Reset local answer state whenever problem changes
  useEffect(() => {
    stop();
    const count = currentProblem.answers?.length ?? 0;
    setBlankValues(Array(count).fill(""));
    setBlankStatus(Array(count).fill("idle"));
    setActiveBlank(count > 0 ? 0 : null);
    setSelectedChoice(null);
    setFeedback(null);
    setShowHint(false);
  }, [currentProblem.id, currentProblem.answers?.length, stop]);

  const goToProblem = useCallback(
    (nextWsIdx: number, nextProbIdx: number) => {
      setWsIdx(nextWsIdx);
      setProbIdx(nextProbIdx);
    },
    []
  );

  const goNext = useCallback(() => {
    if (probIdx + 1 < currentWorksheet.problems.length) {
      goToProblem(wsIdx, probIdx + 1);
    } else if (wsIdx + 1 < chapter.worksheets.length) {
      goToProblem(wsIdx + 1, 0);
    }
  }, [
    probIdx,
    wsIdx,
    currentWorksheet.problems.length,
    chapter.worksheets.length,
    goToProblem,
  ]);

  const goPrev = useCallback(() => {
    if (probIdx > 0) {
      goToProblem(wsIdx, probIdx - 1);
    } else if (wsIdx > 0) {
      const prevWs = chapter.worksheets[wsIdx - 1];
      goToProblem(wsIdx - 1, prevWs.problems.length - 1);
    }
  }, [probIdx, wsIdx, chapter.worksheets, goToProblem]);

  const hasPrev = wsIdx > 0 || probIdx > 0;
  const hasNext =
    wsIdx < chapter.worksheets.length - 1 ||
    probIdx < currentWorksheet.problems.length - 1;

  // Digit input for fill-blank problems
  const handleDigit = useCallback(
    (digit: string) => {
      if (currentProblem.kind !== "fill-blank") return;
      const expected = currentProblem.answers ?? [];
      if (expected.length === 0) return;

      const idx = activeBlank ?? 0;
      const maxLen = Math.max(expected[idx]?.length ?? 2, 2);

      setBlankValues((prev) => {
        const next = [...prev];
        const curr = next[idx] ?? "";
        const updated = curr.length >= maxLen ? digit : curr + digit;
        next[idx] = updated;

        // Auto-advance to next blank if single-digit expected and there is a next empty blank
        if (
          expected[idx]?.length === 1 &&
          updated.length === 1 &&
          idx + 1 < expected.length
        ) {
          setActiveBlank(idx + 1);
        }
        return next;
      });

      setBlankStatus((prev) => {
        const next = [...prev];
        next[idx] = "idle";
        return next;
      });
      setFeedback(null);
    },
    [activeBlank, currentProblem]
  );

  const handleBackspace = useCallback(() => {
    if (currentProblem.kind !== "fill-blank") return;
    const idx = activeBlank ?? 0;
    setBlankValues((prev) => {
      const next = [...prev];
      const curr = next[idx] ?? "";
      if (curr.length > 0) {
        next[idx] = curr.slice(0, -1);
      } else if (idx > 0) {
        setActiveBlank(idx - 1);
        next[idx - 1] = (next[idx - 1] ?? "").slice(0, -1);
      }
      return next;
    });
    setBlankStatus((prev) => {
      const next = [...prev];
      next[idx] = "idle";
      return next;
    });
    setFeedback(null);
  }, [activeBlank, currentProblem.kind]);

  const handleCheckFillBlank = useCallback(() => {
    if (currentProblem.kind !== "fill-blank") return;
    const expected = currentProblem.answers ?? [];
    if (expected.length === 0) return;

    const statuses: Array<"idle" | "correct" | "wrong"> = expected.map(
      (ans, i) => ((blankValues[i] ?? "").trim() === ans ? "correct" : "wrong")
    );
    setBlankStatus(statuses);

    const allCorrect = statuses.every((s) => s === "correct");
    if (allCorrect) {
      markSolved(currentProblem.id);
      setFeedback({
        kind: "correct",
        ja: "だいせいかい！すごいね！",
        romaji: "Daiseikai! Sugoi ne!",
        mn: "Маш зөв! Мундаг байна!",
        en: "Correct! Awesome job!",
      });
      speakJa(`せいかい！${currentProblem.solvedSpeech}`);
    } else {
      const firstWrong = statuses.findIndex((s) => s === "wrong");
      if (firstWrong !== -1) setActiveBlank(firstWrong);
      setFeedback({
        kind: "wrong",
        ja: "もういちど かんがえてみよう！",
        romaji: "Mou ichido kangaete miyou!",
        mn: "Дахиад нэг сайн бодоод үзээрэй!",
        en: "Let's try thinking about it one more time!",
      });
      speakJa("もういちど かんがえてみよう！");
    }
  }, [blankValues, currentProblem, markSolved, speakJa]);

  const handleSelectChoice = (choiceId: "あ" | "い" | "う") => {
    setSelectedChoice(choiceId);
    const isRight = choiceId === currentProblem.correctChoice;
    const fb = currentProblem.choiceFeedback?.[choiceId];
    if (isRight) {
      markSolved(currentProblem.id);
      const ja = fb?.ja ?? "だいせいかい！";
      const romaji = fb?.romaji ?? "Daiseikai!";
      const mn = fb?.mn ?? "Маш зөв!";
      const en = fb?.en ?? "Correct!";
      setFeedback({ kind: "correct", ja, romaji, mn, en });
      speakJa(ja);
    } else {
      const ja = fb?.ja ?? "もういちど かんがえてみよう！";
      const romaji = fb?.romaji ?? "Mou ichido kangaete miyou!";
      const mn = fb?.mn ?? "Дахиад бодоод үзээрэй!";
      const en = fb?.en ?? "Try again!";
      setFeedback({ kind: "wrong", ja, romaji, mn, en });
      speakJa(ja);
    }
  };

  // Physical keyboard support in Solve mode
  useEffect(() => {
    if (mode !== "solve" || currentProblem.kind !== "fill-blank") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (feedback?.kind === "correct" && hasNext) {
          goNext();
        } else {
          handleCheckFillBlank();
        }
      } else if (e.key === "ArrowRight" || e.key === "Tab") {
        const count = currentProblem.answers?.length ?? 0;
        if (count > 1) {
          e.preventDefault();
          setActiveBlank((prev) => ((prev ?? 0) + 1) % count);
        }
      } else if (e.key === "ArrowLeft") {
        const count = currentProblem.answers?.length ?? 0;
        if (count > 1) {
          e.preventDefault();
          setActiveBlank((prev) => ((prev ?? 0) - 1 + count) % count);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    mode,
    currentProblem,
    handleDigit,
    handleBackspace,
    handleCheckFillBlank,
    feedback?.kind,
    hasNext,
    goNext,
  ]);

  const progressPct =
    totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0;

  return (
    <div
      className="min-h-screen w-full px-3 sm:px-5 pt-3 pb-28 text-slate-900"
      style={{
        background:
          "linear-gradient(160deg, #ecfdf5 0%, #f0f9ff 50%, #fefce8 100%)",
      }}
    >
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/sansu"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/90 hover:bg-white text-slate-700 font-bold text-sm shadow-sm border border-emerald-100 transition active:scale-95"
          >
            <span>←</span>
            <span>Бүлгүүд</span>
          </Link>

          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            <button
              type="button"
              onClick={() => setShowRomaji((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition active:scale-95 ${
                showRomaji
                  ? "bg-violet-500 text-white border-violet-500 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200"
              }`}
            >
              🔤 Romaji
            </button>
            <button
              type="button"
              onClick={() => setShowMn((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition active:scale-95 ${
                showMn
                  ? "bg-sky-500 text-white border-sky-500 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200"
              }`}
            >
              🇲🇳 Монгол
            </button>
            <button
              type="button"
              onClick={() => setShowEn((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition active:scale-95 ${
                showEn
                  ? "bg-indigo-500 text-white border-indigo-500 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200"
              }`}
            >
              🇬🇧 EN
            </button>
            {solvedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Энэ бүлгийн бодсон явцыг шинээр эхлүүлэх үү?"
                    )
                  ) {
                    resetChapter(allProblemIds);
                  }
                }}
                title="Шинээр эхлүүлэх"
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-500 border border-slate-200 hover:text-rose-500 transition"
              >
                ↺
              </button>
            )}
          </div>
        </div>

        {/* Chapter Header Card */}
        <div className="rounded-3xl bg-white shadow-md border border-emerald-100 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${chapter.gradient} text-white flex flex-col items-center justify-center shadow-md shrink-0`}
              >
                <span className="text-[10px] font-bold opacity-90 leading-none">
                  {chapter.grade}
                </span>
                <span className="text-xl sm:text-2xl font-black leading-tight">
                  {chapter.number}
                </span>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                  {chapter.number}. {chapter.titleJa}
                </h1>
                {showRomaji && (
                  <p className="text-xs font-semibold text-violet-600">
                    {chapter.titleRomaji}
                  </p>
                )}
                {showMn && (
                  <p className="text-sm font-bold text-emerald-700">
                    🇲🇳 {chapter.titleMn}{" "}
                    <span className="text-xs font-semibold text-slate-400">
                      ({chapter.pages})
                    </span>
                  </p>
                )}
                {showEn && (
                  <p className="text-xs font-semibold text-indigo-600">
                    🇬🇧 {chapter.titleEn}
                  </p>
                )}
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black">
                {solvedCount} / {totalProblems} ✅
              </span>
            </div>
          </div>

          {/* Goal sentence with Read Aloud */}
          <div className="mt-3 rounded-2xl bg-amber-50/90 border border-amber-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-white text-[11px] font-black">
                  めあて
                </span>
                <span className="text-sm sm:text-base font-bold text-slate-800">
                  {chapter.goalJa}
                </span>
              </div>
              {showRomaji && (
                <p className="text-xs font-semibold text-violet-600">
                  {chapter.goalRomaji}
                </p>
              )}
              {showMn && (
                <p className="text-xs font-medium text-amber-800">
                  🇲🇳 {chapter.goalMn}
                </p>
              )}
              {showEn && (
                <p className="text-xs font-medium text-indigo-700">
                  🇬🇧 {chapter.goalEn}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => speakJa(chapter.goalJa, "goal")}
              className={`shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs transition active:scale-95 ${
                speakingId === "goal"
                  ? "bg-amber-500 text-white"
                  : "bg-white text-amber-700 border border-amber-300 hover:bg-amber-100"
              }`}
            >
              🔊 よむ
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Mode Switcher: Solve vs Read Sentences */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-white/90 shadow-sm border border-emerald-100">
          <button
            type="button"
            onClick={() => setMode("solve")}
            className={`py-2.5 px-3 rounded-xl font-extrabold text-sm sm:text-base transition flex items-center justify-center gap-2 ${
              mode === "solve"
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span>✏️</span>
            <span>Бодлого бодох</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("read")}
            className={`py-2.5 px-3 rounded-xl font-extrabold text-sm sm:text-base transition flex items-center justify-center gap-2 ${
              mode === "read"
                ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span>📖</span>
            <span>Өгүүлбэр унших</span>
          </button>
        </div>

        {/* ================================================================ */}
        {/* MODE 1: SOLVE PROBLEMS                                           */}
        {/* ================================================================ */}
        {mode === "solve" ? (
          <div className="space-y-4">
            {/* Worksheet Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {chapter.worksheets.map((ws, idx) => {
                const wsSolved = ws.problems.filter((p) =>
                  solvedSet.has(p.id)
                ).length;
                const wsAllDone = wsSolved === ws.problems.length;
                const active = idx === wsIdx;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => goToProblem(idx, 0)}
                    className={`rounded-2xl p-2.5 text-left border-2 transition active:scale-95 ${
                      active
                        ? "bg-white border-emerald-500 shadow-md"
                        : "bg-white/75 border-transparent hover:border-emerald-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                          ws.kind === "kihon"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-sky-100 text-sky-700"
                        }`}
                      >
                        {ws.sheetNumber}{" "}
                        {ws.kind === "kihon" ? "きほん" : "れんしゅう"}
                      </span>
                      <span className="text-[11px] font-black text-emerald-600">
                        {wsAllDone
                          ? "✅"
                          : `${wsSolved}/${ws.problems.length}`}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-700 truncate">
                      {ws.titleMn}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Problem Stepper Pills */}
            <div className="flex items-center gap-1.5 flex-wrap bg-white/80 rounded-2xl p-2 border border-slate-100">
              {currentWorksheet.problems.map((p, idx) => {
                const done = solvedSet.has(p.id);
                const active = idx === probIdx;
                const label = p.subBadge
                  ? `${p.sectionBadge} ${p.subBadge}`
                  : p.sectionBadge;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => goToProblem(wsIdx, idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition active:scale-95 flex items-center gap-1 ${
                      active
                        ? "bg-emerald-500 text-white shadow-sm"
                        : done
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <span>{label}</span>
                    {done && <span>✓</span>}
                  </button>
                );
              })}
            </div>

            {/* Main Problem Card */}
            <div className="rounded-3xl bg-white shadow-lg border-2 border-emerald-100 p-4 sm:p-6 space-y-5">
              {/* Instruction Header */}
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-xl font-black text-sm ${
                        currentProblem.isChallenge
                          ? "bg-amber-500 text-white"
                          : "bg-slate-800 text-white"
                      }`}
                    >
                      {currentProblem.sectionBadge}
                    </span>
                    {currentProblem.subBadge && (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 font-black text-sm">
                        {currentProblem.subBadge}
                      </span>
                    )}
                    <div className="text-lg sm:text-xl font-extrabold text-slate-900">
                      <RubyText parts={currentProblem.instructionParts} />
                    </div>
                  </div>
                  {showRomaji && (
                    <p className="text-xs sm:text-sm font-semibold text-violet-600 pl-1">
                      🔤 {currentProblem.instructionRomaji}
                    </p>
                  )}
                  {showMn && (
                    <p className="text-xs sm:text-sm font-semibold text-sky-700 pl-1">
                      🇲🇳 {currentProblem.instructionMn}
                    </p>
                  )}
                  {showEn && (
                    <p className="text-xs sm:text-sm font-semibold text-indigo-600 pl-1">
                      🇬🇧 {currentProblem.instructionEn}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakJa(currentProblem.instructionSpeech, "inst")
                  }
                  className={`shrink-0 px-3 py-2 rounded-2xl font-extrabold text-xs sm:text-sm transition active:scale-95 flex items-center gap-1 ${
                    speakingId === "inst"
                      ? "bg-emerald-500 text-white shadow"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  }`}
                >
                  <span>🔊</span>
                  <span className="hidden sm:inline">よむ</span>
                </button>
              </div>

              {/* Optional Extra Step (e.g., ① 10こずつ ○で かこみましょう。) */}
              {currentProblem.extraStepParts && (
                <div className="rounded-2xl bg-rose-50/70 border border-rose-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="text-base sm:text-lg font-bold text-slate-800">
                      <RubyText parts={currentProblem.extraStepParts} />
                    </div>
                    {showRomaji && currentProblem.extraStepRomaji && (
                      <p className="text-xs font-semibold text-violet-600">
                        🔤 {currentProblem.extraStepRomaji}
                      </p>
                    )}
                    {showMn && currentProblem.extraStepMn && (
                      <p className="text-xs font-medium text-rose-700">
                        🇲🇳 {currentProblem.extraStepMn}
                      </p>
                    )}
                    {showEn && currentProblem.extraStepEn && (
                      <p className="text-xs font-medium text-indigo-600">
                        🇬🇧 {currentProblem.extraStepEn}
                      </p>
                    )}
                  </div>
                  {currentProblem.extraStepSpeech && (
                    <button
                      type="button"
                      onClick={() =>
                        speakJa(currentProblem.extraStepSpeech!, "extra")
                      }
                      className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white text-rose-600 border border-rose-200 text-xs font-extrabold hover:bg-rose-100 active:scale-95"
                    >
                      🔊
                    </button>
                  )}
                </div>
              )}

              {/* Interactive Visuals */}
              {currentProblem.visual?.type === "candies" && (
                <div className="rounded-2xl bg-slate-50/80 border border-slate-200 p-3">
                  <CandyCounter
                    tens={currentProblem.visual.tens}
                    ones={currentProblem.visual.ones}
                    onSpeak={(txt) => speakJa(txt)}
                  />
                </div>
              )}

              {currentProblem.visual?.type === "eggs" && (
                <div className="rounded-2xl bg-slate-50/80 border border-slate-200 p-3">
                  <EggCounter
                    cartons={currentProblem.visual.cartons}
                    loose={currentProblem.visual.loose}
                    onSpeak={(txt) => speakJa(txt)}
                  />
                </div>
              )}

              {currentProblem.visual?.type === "blocks" && (
                <div className="rounded-2xl bg-slate-50/80 border border-slate-200 p-3">
                  <BaseTenBlocks
                    tens={currentProblem.visual.tens}
                    ones={currentProblem.visual.ones}
                    color={currentProblem.visual.color}
                    onSpeak={(txt) => speakJa(txt)}
                  />
                </div>
              )}

              {/* Problem Sentence & Blanks (Fill-Blank) */}
              {currentProblem.kind === "fill-blank" && (
                <div className="rounded-2xl bg-emerald-50/50 border-2 border-emerald-200/80 p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
                      <RubyText
                        parts={currentProblem.questionParts}
                        blankValues={blankValues}
                        activeBlank={activeBlank}
                        blankStatus={blankStatus}
                        onSelectBlank={(i) => setActiveBlank(i)}
                        showPlaceHint={showPlaceHint || showHint}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakJa(
                          isCurrentSolved
                            ? currentProblem.solvedSpeech
                            : currentProblem.questionSpeech,
                          "question"
                        )
                      }
                      className={`shrink-0 px-3 py-2 rounded-2xl font-extrabold text-xs sm:text-sm transition active:scale-95 ${
                        speakingId === "question"
                          ? "bg-pink-500 text-white shadow"
                          : "bg-white text-pink-600 border border-pink-200 hover:bg-pink-50"
                      }`}
                    >
                      🔊 ぶんを よむ
                    </button>
                  </div>

                  {showRomaji && (
                    <p className="text-xs sm:text-sm font-semibold text-violet-600">
                      🔤 {currentProblem.questionRomaji}
                    </p>
                  )}
                  {showMn && (
                    <p className="text-xs sm:text-sm font-semibold text-slate-600">
                      🇲🇳 {currentProblem.questionMn}
                    </p>
                  )}
                  {showEn && (
                    <p className="text-xs sm:text-sm font-semibold text-indigo-600">
                      🇬🇧 {currentProblem.questionEn}
                    </p>
                  )}
                </div>
              )}

              {/* Picture Choice Problem (Sheet 18 Back — つかう力) */}
              {currentProblem.kind === "picture-choice" &&
                currentProblem.visual?.type === "pencil-choices" && (
                  <div className="space-y-4">
                    {/* Sentence Box */}
                    <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-lg sm:text-xl font-black text-slate-900">
                          <RubyText parts={currentProblem.visual.boxParts} />
                        </div>
                        {showRomaji && (
                          <p className="text-xs sm:text-sm font-semibold text-violet-600">
                            🔤 {currentProblem.visual.boxRomaji}
                          </p>
                        )}
                        {showMn && (
                          <p className="text-xs sm:text-sm font-semibold text-amber-800">
                            🇲🇳 {currentProblem.visual.boxMn}
                          </p>
                        )}
                        {showEn && (
                          <p className="text-xs sm:text-sm font-semibold text-indigo-700">
                            🇬🇧 {currentProblem.visual.boxEn}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakJa(currentProblem.visual!.type === "pencil-choices" ? currentProblem.visual!.boxSpeech : "", "box")
                        }
                        className="shrink-0 px-3 py-2 rounded-2xl bg-white text-amber-700 border border-amber-300 font-extrabold text-xs hover:bg-amber-100 active:scale-95"
                      >
                        🔊 よむ
                      </button>
                    </div>

                    {/* 3 Illustrated Choices */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {currentProblem.visual.choices.map((ch) => {
                        const isSelected = selectedChoice === ch.id;
                        const isCorrect =
                          isSelected && ch.id === currentProblem.correctChoice;
                        const isWrong =
                          isSelected && ch.id !== currentProblem.correctChoice;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => handleSelectChoice(ch.id)}
                            className={`rounded-2xl p-3 border-2 transition-all active:scale-95 flex flex-col items-center justify-between text-center ${
                              isCorrect
                                ? "bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200 shadow-md"
                                : isWrong
                                  ? "bg-rose-50 border-rose-400 ring-4 ring-rose-100"
                                  : "bg-white border-slate-200 hover:border-amber-400 hover:shadow-md"
                            }`}
                          >
                            <div className="w-full flex items-center justify-between">
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-white font-black text-base">
                                {ch.label}
                              </span>
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speakJa(`${ch.label}。${ch.descriptionJa}`);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.stopPropagation();
                                    speakJa(`${ch.label}。${ch.descriptionJa}`);
                                  }
                                }}
                                className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600"
                              >
                                🔊
                              </span>
                            </div>

                            <PencilChoiceIllustration kind={ch.kind} />

                            {showHint && (
                              <div className="mt-1 space-y-0.5">
                                <p className="text-[11px] font-bold text-slate-600">
                                  {ch.descriptionJa}
                                </p>
                                {showRomaji && (
                                  <p className="text-[10px] font-semibold text-violet-600">
                                    {ch.descriptionRomaji}
                                  </p>
                                )}
                                {showMn && (
                                  <p className="text-[10px] font-medium text-sky-700">
                                    🇲🇳 {ch.descriptionMn}
                                  </p>
                                )}
                                {showEn && (
                                  <p className="text-[10px] font-medium text-indigo-600">
                                    🇬🇧 {ch.descriptionEn}
                                  </p>
                                )}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* Feedback Banner */}
              {feedback && (
                <div
                  className={`rounded-2xl p-3.5 border-2 flex items-center justify-between gap-3 animate-fade-in ${
                    feedback.kind === "correct"
                      ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                      : "bg-rose-50 border-rose-300 text-rose-900"
                  }`}
                >
                  <div className="space-y-0.5">
                    <p className="font-black text-base">
                      {feedback.kind === "correct" ? "🎉 " : "💡 "}
                      {feedback.ja}
                    </p>
                    {showRomaji && feedback.romaji && (
                      <p className="text-xs font-semibold text-violet-700">
                        🔤 {feedback.romaji}
                      </p>
                    )}
                    {showMn && (
                      <p className="text-xs sm:text-sm font-semibold opacity-85">
                        🇲🇳 {feedback.mn}
                      </p>
                    )}
                    {showEn && feedback.en && (
                      <p className="text-xs sm:text-sm font-semibold text-indigo-700">
                        🇬🇧 {feedback.en}
                      </p>
                    )}
                  </div>
                  {feedback.kind === "correct" && hasNext && (
                    <button
                      type="button"
                      onClick={goNext}
                      className="shrink-0 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm shadow active:scale-95"
                    >
                      Дараах →
                    </button>
                  )}
                </div>
              )}

              {/* Hint Box */}
              {showHint && (
                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-sky-900">
                      💡 ヒント：{currentProblem.hintJa}
                    </p>
                    <button
                      type="button"
                      onClick={() => speakJa(currentProblem.hintJa)}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-white text-sky-700 border border-sky-200 text-xs font-extrabold"
                    >
                      🔊
                    </button>
                  </div>
                  {showRomaji && (
                    <p className="text-xs font-semibold text-violet-600">
                      🔤 {currentProblem.hintRomaji}
                    </p>
                  )}
                  {showMn && (
                    <p className="text-xs font-medium text-sky-800">
                      🇲🇳 {currentProblem.hintMn}
                    </p>
                  )}
                  {showEn && (
                    <p className="text-xs font-medium text-indigo-700">
                      🇬🇧 {currentProblem.hintEn}
                    </p>
                  )}
                </div>
              )}

              {/* On-Screen Number Pad (for Fill-Blank problems) */}
              {currentProblem.kind === "fill-blank" && (
                <div className="space-y-2.5 pt-1">
                  <div className="grid grid-cols-5 gap-2">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map(
                      (d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => handleDigit(d)}
                          className="h-12 sm:h-14 rounded-2xl bg-slate-100 hover:bg-emerald-100 active:bg-emerald-200 text-slate-900 font-black text-xl sm:text-2xl shadow-sm border border-slate-200 transition active:scale-95"
                        >
                          {d}
                        </button>
                      )
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleBackspace}
                      className="h-12 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-black text-base transition active:scale-95"
                    >
                      ⌫ Арилгах
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className={`h-12 rounded-2xl font-extrabold text-sm transition active:scale-95 border ${
                        showHint
                          ? "bg-sky-500 text-white border-sky-500"
                          : "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100"
                      }`}
                    >
                      💡 ヒント
                    </button>
                    <button
                      type="button"
                      onClick={handleCheckFillBlank}
                      className="h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black text-sm sm:text-base shadow-md transition active:scale-95"
                    >
                      ✓ こたえあわせ
                    </button>
                  </div>
                </div>
              )}

              {/* Hint button for picture-choice problems */}
              {currentProblem.kind === "picture-choice" && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className={`px-4 py-2 rounded-2xl font-extrabold text-sm transition active:scale-95 border ${
                      showHint
                        ? "bg-sky-500 text-white border-sky-500"
                        : "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100"
                    }`}
                  >
                    💡 ヒントを みる (Тусламж)
                  </button>
                </div>
              )}

              {/* Bottom Prev / Next Navigation */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={goPrev}
                  className="px-4 py-2 rounded-xl font-bold text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition active:scale-95"
                >
                  ← Өмнөх
                </button>

                <button
                  type="button"
                  onClick={() => setShowPlaceHint((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                    showPlaceHint
                      ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                      : "bg-white text-slate-500 border-slate-200"
                  }`}
                >
                  十・一 ガイド
                </button>

                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={goNext}
                  className="px-4 py-2 rounded-xl font-bold text-sm bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed transition active:scale-95"
                >
                  Дараах →
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ================================================================ */
          /* MODE 2: READ SENTENCES (Өгүүлбэр унших горим)                     */
          /* ================================================================ */
          <div className="space-y-4">
            <div className="rounded-2xl bg-white/90 border border-pink-100 p-3.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
              <p className="text-xs sm:text-sm font-bold text-slate-700">
                👆 Өгүүлбэр дээр дарж Япон дуудлагаар сонсож, дагаж уншаарай!
              </p>
              <button
                type="button"
                onClick={() => setShowReadAnswers((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition active:scale-95 ${
                  showReadAnswers
                    ? "bg-emerald-500 text-white border-emerald-500"
                    : "bg-white text-slate-600 border-slate-200"
                }`}
              >
                {showReadAnswers ? "👁️ Хариу харагдаж байна" : "👁️ Хариуг харуулах"}
              </button>
            </div>

            {chapter.worksheets.map((ws) => (
              <div
                key={ws.id}
                className="rounded-3xl bg-white shadow-md border border-pink-100 p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900">
                      {ws.titleJa}
                    </h2>
                    <p className="text-xs font-bold text-slate-500">
                      {ws.titleMn} ({ws.pages})
                    </p>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-pink-50 text-pink-600">
                    {ws.problems.length} өгүүлбэр
                  </span>
                </div>

                <div className="space-y-2.5">
                  {ws.problems.map((p) => {
                    const speechText = showReadAnswers
                      ? p.solvedSpeech
                      : `${p.instructionSpeech} ${p.questionSpeech}`;
                    const isActiveSpeak = speakingId === p.id;

                    return (
                      <div
                        key={p.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => speakJa(speechText, p.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            speakJa(speechText, p.id);
                          }
                        }}
                        className={`rounded-2xl p-3.5 border-2 transition cursor-pointer active:scale-[0.99] ${
                          isActiveSpeak
                            ? "bg-pink-50 border-pink-400 shadow-sm"
                            : "bg-slate-50/70 border-slate-100 hover:border-pink-200 hover:bg-pink-50/30"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1.5 min-w-0">
                            {/* Instruction line */}
                            <div className="flex items-center gap-1.5 flex-wrap text-sm font-bold text-slate-500">
                              <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-white text-[11px] font-black">
                                {p.sectionBadge}
                                {p.subBadge ? ` ${p.subBadge}` : ""}
                              </span>
                              <RubyText parts={p.instructionParts} />
                            </div>
                            {showRomaji && (
                              <p className="text-[11px] font-semibold text-violet-500">
                                {p.instructionRomaji}
                              </p>
                            )}

                            {/* Main sentence */}
                            <div className="text-lg sm:text-xl font-extrabold text-slate-900">
                              <RubyText
                                parts={p.questionParts}
                                readOnlyAnswers={
                                  showReadAnswers ? p.answers : []
                                }
                                showPlaceHint={showPlaceHint}
                              />
                            </div>

                            {showRomaji && (
                              <p className="text-xs font-semibold text-violet-600">
                                🔤 {p.questionRomaji}
                              </p>
                            )}
                            {showMn && (
                              <p className="text-xs font-semibold text-sky-700">
                                🇲🇳 {p.questionMn}
                              </p>
                            )}
                            {showEn && (
                              <p className="text-xs font-semibold text-indigo-600">
                                🇬🇧 {p.questionEn}
                              </p>
                            )}
                          </div>

                          <span
                            className={`shrink-0 px-3 py-2 rounded-xl text-xs font-black transition ${
                              isActiveSpeak
                                ? "bg-pink-500 text-white"
                                : "bg-white text-pink-600 border border-pink-200"
                            }`}
                          >
                            🔊
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
