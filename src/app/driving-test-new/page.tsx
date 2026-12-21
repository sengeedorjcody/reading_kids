"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  HONMEN_EXAM_COUNT,
  KARIMEN_EXAM_COUNT,
  getExamDefinition,
  type ExamCategory,
  type ExamDefinition,
  type ExamEntry,
} from "@/data/drivingExamSets";
import { TEXT_SIZE_CLASSES, TEXT_SIZES, useLangPrefs } from "@/hooks/useLangPrefs";
import { useSpeech } from "@/hooks/useSpeech";
import QuestionImage from "@/components/QuestionImage";
import QuitDialog, { useBackGuard } from "@/components/QuitDialog";

type Screen = "menu" | "exam" | "result";

// Regular answer: boolean; Hazard answer: [boolean|null, boolean|null, boolean|null]
type RegularAnswers = Record<number, boolean>;
type HazardAnswers = Record<number, [boolean | null, boolean | null, boolean | null]>;

interface BestRecord {
  score: number;
  maxScore: number;
  passed: boolean;
}

const BEST_KEY = "drivingTestNewBest.v1";

function loadBest(): Record<string, BestRecord> {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveBest(map: Record<string, BestRecord>) {
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(map));
  } catch {
    /* ignore storage errors */
  }
}

function fmtCountdown(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function isEntryAnswered(entry: ExamEntry, reg: RegularAnswers, haz: HazardAnswers): boolean {
  if (entry.kind === "regular") return reg[entry.num] !== undefined;
  const h = haz[entry.num];
  return Boolean(h && h[0] !== null && h[1] !== null && h[2] !== null);
}

function isEntryCorrect(entry: ExamEntry, reg: RegularAnswers, haz: HazardAnswers): boolean {
  if (entry.kind === "regular") return reg[entry.num] === entry.question.answer;
  const h = haz[entry.num];
  if (!h) return false;
  return (
    h[0] === entry.hazard.statements[0].answer &&
    h[1] === entry.hazard.statements[1].answer &&
    h[2] === entry.hazard.statements[2].answer
  );
}

export default function DrivingTestNewPage() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [exam, setExam] = useState<ExamDefinition | null>(null);
  const [idx, setIdx] = useState(0);
  const [regAns, setRegAns] = useState<RegularAnswers>({});
  const [hazAns, setHazAns] = useState<HazardAnswers>({});
  const [remaining, setRemaining] = useState(0);
  const [quitOpen, setQuitOpen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<"wrong" | "all">("wrong");
  const [bestScores, setBestScores] = useState<Record<string, BestRecord>>({});
  const [showNumbers, setShowNumbers] = useState(false);

  const {
    showJa,
    setShowJa,
    showRomaji,
    setShowRomaji,
    showMn,
    setShowMn,
    showEn,
    setShowEn,
    textSize,
    stepTextSize,
  } = useLangPrefs();
  const ts = TEXT_SIZE_CLASSES[textSize];
  const { speak, stop } = useSpeech();

  useEffect(() => {
    setBestScores(loadBest());
  }, []);

  const scoreExam = useCallback(
    (targetExam: ExamDefinition, reg: RegularAnswers, haz: HazardAnswers) => {
      stop();
      let points = 0;
      for (const entry of targetExam.entries) {
        if (isEntryCorrect(entry, reg, haz)) {
          points += entry.kind === "hazard" ? 2 : 1;
        }
      }
      const passed = points >= targetExam.passScore;
      const key = `${targetExam.category}-${targetExam.no}`;
      setBestScores((prev) => {
        const cur = prev[key];
        if (!cur || points >= cur.score) {
          const next = { ...prev, [key]: { score: points, maxScore: targetExam.maxScore, passed } };
          saveBest(next);
          return next;
        }
        return prev;
      });
      setReviewFilter("wrong");
      setScreen("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [stop]
  );

  // Refs for auto-scoring when countdown hits 0
  const regRef = useRef(regAns);
  const hazRef = useRef(hazAns);
  regRef.current = regAns;
  hazRef.current = hazAns;

  useEffect(() => {
    if (screen !== "exam" || !exam) return;
    const t = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          scoreExam(exam, regRef.current, hazRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [screen, exam, scoreExam]);

  useBackGuard(screen === "exam", () => setQuitOpen(true));
  useEffect(() => {
    if (screen !== "exam") setQuitOpen(false);
  }, [screen]);

  function startExam(category: ExamCategory, no: number) {
    stop();
    const def = getExamDefinition(category, no);
    setExam(def);
    setIdx(0);
    setRegAns({});
    setHazAns({});
    setRemaining(def.durationSec);
    setShowNumbers(false);
    setScreen("exam");
    window.scrollTo({ top: 0 });
  }

  const goNext = useCallback(() => {
    if (!exam) return;
    stop();
    setIdx((i) => Math.min(exam.entries.length - 1, i + 1));
  }, [exam, stop]);

  const goPrev = useCallback(() => {
    if (!exam) return;
    stop();
    setIdx((i) => Math.max(0, i - 1));
  }, [exam, stop]);

  // Keyboard navigation during exam
  useEffect(() => {
    if (screen !== "exam" || quitOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key;
      if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [screen, quitOpen, goNext, goPrev]);

  function answerRegular(num: number, val: boolean) {
    if (!exam) return;
    setRegAns((prev) => ({ ...prev, [num]: val }));
    // Auto-advance to the next question like karimen-honmen.com
    if (idx < exam.entries.length - 1) {
      stop();
      setTimeout(() => {
        setIdx((cur) => (cur < exam.entries.length - 1 ? cur + 1 : cur));
      }, 120);
    }
  }

  function answerHazard(num: number, subIdx: 0 | 1 | 2, val: boolean) {
    setHazAns((prev) => {
      const cur: [boolean | null, boolean | null, boolean | null] = prev[num]
        ? [...prev[num]]
        : [null, null, null];
      cur[subIdx] = val;
      return { ...prev, [num]: cur };
    });
  }

  const answeredCount = useMemo(() => {
    if (!exam) return 0;
    return exam.entries.filter((e) => isEntryAnswered(e, regAns, hazAns)).length;
  }, [exam, regAns, hazAns]);

  const langToolbar = (
    <div className="flex items-center flex-wrap gap-1.5">
      <div className="flex items-center gap-0.5 bg-white border border-slate-300 rounded-full p-0.5 shadow-xs">
        <button
          type="button"
          onClick={() => stepTextSize(-1)}
          disabled={textSize === TEXT_SIZES[0]}
          aria-label="Текстийг жижигрүүлэх"
          className="px-2 py-0.5 rounded-full text-xs font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-30"
        >
          A-
        </button>
        <button
          type="button"
          onClick={() => stepTextSize(1)}
          disabled={textSize === TEXT_SIZES[TEXT_SIZES.length - 1]}
          aria-label="Текстийг томруулах"
          className="px-2 py-0.5 rounded-full text-xs font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-30"
        >
          A+
        </button>
      </div>
      {(
        [
          ["JP", showJa, setShowJa],
          ["Romaji", showRomaji, setShowRomaji],
          ["MN", showMn, setShowMn],
          ["EN", showEn, setShowEn],
        ] as const
      ).map(([label, active, setter]) => (
        <button
          key={label}
          type="button"
          onClick={() => setter(!active)}
          className={`px-2.5 py-1 rounded-full text-xs font-extrabold border transition-colors ${
            active
              ? "bg-[#3374AC] text-white border-[#3374AC]"
              : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  // ── MENU SCREEN ─────────────────────────────────────────────────────────────
  if (screen === "menu") {
    const karimenList = Array.from({ length: KARIMEN_EXAM_COUNT }, (_, i) => i + 1);
    const honmenList = Array.from({ length: HONMEN_EXAM_COUNT }, (_, i) => i + 1);

    return (
      <div className="min-h-screen bg-[#FAF6E6] text-[#111827] pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5">
          {/* Top navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7 pb-3 border-b border-[#E7E0C5]">
            <Link
              href="/driving-test"
              className="font-mn text-sm font-bold text-[#2B6CB0] hover:underline"
            >
              ← Жолооны тест рүү буцах
            </Link>
            {langToolbar}
          </div>

          {/* Karimen Exam List */}
          <section className="mb-12">
            <div className="text-xs font-extrabold tracking-widest uppercase text-[#2B6CB0] mb-1">
              PRACTICE EXAM LIST
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#111827] mb-1">
              Karimen Exam List
            </h1>
            <p className="font-mn text-sm text-slate-600 mb-5">
              Түр үнэмлэхийн шалгалт · 50 асуулт · 30 минут · 45/50 (90%) тэнцэнэ
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {karimenList.map((n) => {
                const best = bestScores[`karimen-${n}`];
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => startExam("karimen", n)}
                    className="group flex items-center justify-between gap-2 text-left rounded-xl px-4 py-3.5 bg-[#DCEEFF] hover:bg-[#CBE4FF] active:scale-[0.98] transition-all shadow-sm border border-[#C6E0FA]"
                  >
                    <span className="font-bold text-[#235789] text-sm sm:text-base flex items-center gap-2">
                      <span aria-hidden="true">📝</span>
                      <span>Exam {n}</span>
                    </span>
                    {best && (
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                          best.passed
                            ? "bg-emerald-600 text-white"
                            : "bg-rose-500 text-white"
                        }`}
                      >
                        {best.score}/{best.maxScore}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Honmen Exam List */}
          <section>
            <div className="text-xs font-extrabold tracking-widest uppercase text-[#2B6CB0] mb-1">
              PRACTICE EXAM LIST
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827] mb-1">
              Honmen Exam List
            </h2>
            <p className="font-mn text-sm text-slate-600 mb-5">
              Үндсэн үнэмлэхийн шалгалт · 95 асуулт (90 энгийн + 5 аюул таамаглах × 2 оноо) · 50 минут · 90/100 тэнцэнэ
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {honmenList.map((n) => {
                const best = bestScores[`honmen-${n}`];
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => startExam("honmen", n)}
                    className="group flex items-center justify-between gap-2 text-left rounded-xl px-4 py-3.5 bg-[#DCEEFF] hover:bg-[#CBE4FF] active:scale-[0.98] transition-all shadow-sm border border-[#C6E0FA]"
                  >
                    <span className="font-bold text-[#235789] text-sm sm:text-base flex items-center gap-2">
                      <span aria-hidden="true">📝</span>
                      <span>Exam {n}</span>
                    </span>
                    {best && (
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                          best.passed
                            ? "bg-emerald-600 text-white"
                            : "bg-rose-500 text-white"
                        }`}
                      >
                        {best.score}/{best.maxScore}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (!exam) return null;

  // ── RESULT SCREEN ───────────────────────────────────────────────────────────
  if (screen === "result") {
    let score = 0;
    let wrongEntries: ExamEntry[] = [];
    for (const entry of exam.entries) {
      if (isEntryCorrect(entry, regAns, hazAns)) {
        score += entry.kind === "hazard" ? 2 : 1;
      } else {
        wrongEntries.push(entry);
      }
    }
    const passed = score >= exam.passScore;
    const usedSec = exam.durationSec - remaining;
    const shownList = reviewFilter === "wrong" ? wrongEntries : exam.entries;

    return (
      <div className="min-h-screen bg-[#FAF6E6] text-[#111827] pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <button
              type="button"
              onClick={() => setScreen("menu")}
              className="font-mn text-sm font-bold text-[#2B6CB0] hover:underline"
            >
              ← Шалгалтын жагсаалт
            </button>
            {langToolbar}
          </div>

          {/* Score Summary Card */}
          <div
            className={`rounded-2xl p-6 mb-6 border-2 bg-white shadow-sm ${
              passed ? "border-emerald-500" : "border-rose-500"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-slate-500">{exam.title}</div>
                <div
                  className={`font-mn text-2xl sm:text-3xl font-black mt-1 ${
                    passed ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {passed ? "🎉 ТЭНЦЛЭЭ (合格)" : "❌ ТЭНЦСЭНГҮЙ (不合格)"}
                </div>
                <div className="font-mn text-sm text-slate-600 mt-1">
                  Тэнцэх босго: {exam.passScore} / {exam.maxScore} · Хариулсан: {answeredCount}/{exam.entries.length} · Хугацаа: {fmtCountdown(usedSec)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl sm:text-5xl font-black text-[#111827]">
                  {score}
                  <span className="text-xl font-bold text-slate-400"> / {exam.maxScore}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-5">
              <button
                type="button"
                onClick={() => startExam(exam.category, exam.no)}
                className="font-mn px-5 py-2.5 rounded-lg bg-[#3374AC] hover:bg-[#2A6294] text-white font-bold text-sm"
              >
                🔄 Дахин өгөх
              </button>
              <button
                type="button"
                onClick={() => setScreen("menu")}
                className="font-mn px-5 py-2.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-sm"
              >
                📋 Жагсаалт руу буцах
              </button>
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => setReviewFilter("wrong")}
              className={`font-mn px-4 py-2 rounded-lg text-sm font-bold border ${
                reviewFilter === "wrong"
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              Алдсан / Хариулаагүй ({wrongEntries.length})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter("all")}
              className={`font-mn px-4 py-2 rounded-lg text-sm font-bold border ${
                reviewFilter === "all"
                  ? "bg-[#3374AC] text-white border-[#3374AC]"
                  : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              Бүх асуулт ({exam.entries.length})
            </button>
          </div>

          {/* Review list */}
          {shownList.length === 0 ? (
            <div className="font-mn bg-white rounded-xl border border-slate-300 p-8 text-center text-emerald-700 font-bold">
              Бүх асуултад зөв хариулсан байна! 🎉
            </div>
          ) : (
            <div className="space-y-3">
              {shownList.map((entry) => {
                const ok = isEntryCorrect(entry, regAns, hazAns);
                if (entry.kind === "regular") {
                  const q = entry.question;
                  const mine = regAns[entry.num];
                  return (
                    <div
                      key={entry.num}
                      className={`bg-white rounded-xl border p-4 shadow-xs ${
                        ok ? "border-emerald-300" : "border-rose-300"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="font-extrabold text-sm text-slate-800">
                          Question {entry.num}
                        </span>
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span className="font-mn text-slate-500">
                            Таны хариулт:{" "}
                            <strong className={mine === undefined ? "text-slate-400" : mine ? "text-blue-600" : "text-red-600"}>
                              {mine === undefined ? "—" : mine ? "O" : "X"}
                            </strong>
                          </span>
                          <span className="font-mn text-slate-500">
                            Зөв:{" "}
                            <strong className={q.answer ? "text-blue-600" : "text-red-600"}>
                              {q.answer ? "O" : "X"}
                            </strong>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full ${
                              ok ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {ok ? "Зөв" : "Буруу"}
                          </span>
                        </div>
                      </div>

                      {showEn && <p className="font-semibold text-slate-900 text-sm mb-1">{q.en}</p>}
                      {showMn && <p className="font-mn text-slate-800 text-sm mb-1">{q.mn}</p>}
                      {showJa && <p className="text-slate-700 text-sm mb-1">{q.ja}</p>}
                      {showRomaji && q.romaji && (
                        <p className="text-slate-500 text-xs mb-1">{q.romaji}</p>
                      )}

                      {q.image && (
                        <div className="my-2 max-w-xs">
                          <QuestionImage src={q.image} />
                        </div>
                      )}

                      {(q.explainMn || q.explainEn || q.explainJa) && (
                        <div className="mt-2 pt-2 border-t border-slate-100 text-xs space-y-1 text-slate-600">
                          {showMn && q.explainMn && <p className="font-mn">💡 {q.explainMn}</p>}
                          {showEn && q.explainEn && <p>💡 {q.explainEn}</p>}
                          {showJa && q.explainJa && <p>{q.explainJa}</p>}
                        </div>
                      )}
                    </div>
                  );
                }

                // Hazard entry review
                const h = entry.hazard;
                const mine = hazAns[entry.num] ?? [null, null, null];
                return (
                  <div
                    key={entry.num}
                    className={`bg-white rounded-xl border p-4 shadow-xs ${
                      ok ? "border-emerald-300" : "border-rose-300"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="font-extrabold text-sm text-slate-800">
                        Question {entry.num} · ⚠️ Danger Prediction (2 pts)
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          ok ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {ok ? "+2 оноо" : "0 оноо"}
                      </span>
                    </div>

                    {showEn && <p className="font-semibold text-slate-900 text-sm mb-1">{h.en}</p>}
                    {showMn && <p className="font-mn text-slate-800 text-sm mb-1">{h.mn}</p>}
                    {showJa && <p className="text-slate-700 text-sm mb-1">{h.ja}</p>}

                    {entry.image && (
                      <div className="my-2 max-w-xs">
                        <QuestionImage src={entry.image} />
                      </div>
                    )}

                    <div className="space-y-1.5 mt-2">
                      {h.statements.map((st, sIdx) => {
                        const myVal = mine[sIdx];
                        const subOk = myVal === st.answer;
                        return (
                          <div
                            key={sIdx}
                            className={`text-xs p-2 rounded-lg border ${
                              subOk
                                ? "bg-emerald-50/70 border-emerald-200"
                                : "bg-rose-50/70 border-rose-200"
                            }`}
                          >
                            <div className="flex justify-between gap-2">
                              <span className="font-bold">({sIdx + 1})</span>
                              <span className="font-mn">
                                Та:{" "}
                                <strong>{myVal === null ? "—" : myVal ? "O" : "X"}</strong> · Зөв:{" "}
                                <strong className={st.answer ? "text-blue-600" : "text-red-600"}>
                                  {st.answer ? "O" : "X"}
                                </strong>
                              </span>
                            </div>
                            {showEn && <p className="mt-0.5">{st.en}</p>}
                            {showMn && <p className="font-mn mt-0.5">{st.mn}</p>}
                            {showJa && <p className="mt-0.5">{st.ja}</p>}
                          </div>
                        );
                      })}
                    </div>

                    {(h.explainMn || h.explainEn || h.explainJa) && (
                      <div className="mt-2 pt-2 border-t border-slate-100 text-xs space-y-1 text-slate-600">
                        {showMn && h.explainMn && <p className="font-mn">💡 {h.explainMn}</p>}
                        {showEn && h.explainEn && <p>💡 {h.explainEn}</p>}
                        {showJa && h.explainJa && <p>{h.explainJa}</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── EXAM RUNNER SCREEN (matches karimen-honmen.com layout) ─────────────────
  const entry = exam.entries[idx];
  const anyLang = showJa || showRomaji || showMn || showEn;
  const lowTime = remaining <= 5 * 60;

  return (
    <div className="h-[100dvh] sm:h-auto sm:min-h-screen bg-[#FAF6E6] text-[#111827] flex flex-col overflow-hidden sm:overflow-visible sm:pb-12">
      <div className="max-w-4xl w-full mx-auto px-3 sm:px-6 pt-2 sm:pt-4 pb-2 sm:pb-0 flex-1 min-h-0 flex flex-col">
        {/* Top utility bar */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2 sm:mb-3 shrink-0">
          <button
            type="button"
            onClick={() => setQuitOpen(true)}
            className="font-mn text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900"
          >
            ✕ Гарах
          </button>
          {langToolbar}
        </div>

        {/* Title hidden on mobile during exam to fit full viewport height */}
        <h1 className="hidden sm:block text-2xl sm:text-3xl font-black text-[#111827] mb-3 shrink-0">
          {exam.title}
        </h1>

        {/* Centered Timer + Score Button (exact layout from screenshot 1) */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 mb-2 sm:mb-4 shrink-0">
          <div
            className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-lg font-mono font-bold text-sm sm:text-lg text-white shadow-xs ${
              lowTime ? "bg-rose-600 animate-pulse" : "bg-[#4B5968]"
            }`}
          >
            {fmtCountdown(remaining)}
          </div>
          <button
            type="button"
            onClick={() => scoreExam(exam, regAns, hazAns)}
            className="px-7 sm:px-10 py-1.5 sm:py-2 rounded-lg bg-[#3374AC] hover:bg-[#2A6294] active:scale-[0.98] text-white font-bold text-sm sm:text-lg shadow-xs transition-all"
          >
            Score
          </button>
        </div>

        {/* Numbered Question Circle Grid Box (auto-collapsed on mobile, expanded on desktop) */}
        <div className="bg-white border border-slate-500 rounded-lg px-2.5 py-1.5 sm:p-3 mb-2 sm:mb-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowNumbers((v) => !v)}
            className="w-full flex items-center justify-between sm:hidden"
          >
            <span className="font-mn text-xs font-bold text-slate-600">
              Хариулсан: {answeredCount} / {exam.entries.length}
            </span>
            <span className="font-mn text-xs font-bold text-[#2B6CB0]">
              {showNumbers ? "Нуух ▲" : "Дугаар харуулах ▼"}
            </span>
          </button>
          <div
            className={`${
              showNumbers ? "flex mt-2 max-h-28 overflow-y-auto" : "hidden sm:flex"
            } flex-wrap gap-1 sm:gap-1.5`}
          >
            {exam.entries.map((e, i) => {
              const active = i === idx;
              const done = isEntryAnswered(e, regAns, hazAns);
              return (
                <button
                  key={e.num}
                  type="button"
                  onClick={() => {
                    stop();
                    setIdx(i);
                    setShowNumbers(false);
                  }}
                  title={`Question ${e.num}`}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[11px] sm:text-xs font-bold flex items-center justify-center border transition-colors ${
                    active
                      ? "bg-[#111827] text-white border-[#111827] scale-105"
                      : done
                      ? "bg-[#DBEAFE] text-[#1D4ED8] border-[#3B82F6]"
                      : "bg-white text-slate-800 border-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {e.num}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Question Box */}
        <div className="bg-white border border-slate-500 rounded-lg p-3.5 sm:p-6 flex-1 min-h-0 flex flex-col justify-between sm:min-h-[440px]">
          <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
            {/* Question Header + Audio */}
            <div className="flex items-start justify-between gap-2 sm:gap-3 mb-2 sm:mb-3">
              <div className="space-y-1.5 sm:space-y-2 flex-1">
                {entry.kind === "regular" ? (
                  <>
                    {(showEn || !anyLang) && (
                      <p className={`font-bold text-[#111827] leading-snug sm:leading-relaxed ${ts.ja}`}>
                        Question {entry.num}. {entry.question.en}
                      </p>
                    )}
                    {showMn && (
                      <p className={`font-mn font-bold text-slate-800 leading-snug sm:leading-relaxed ${ts.sub}`}>
                        {!showEn && anyLang ? `Асуулт ${entry.num}. ` : ""}
                        {entry.question.mn}
                      </p>
                    )}
                    {showJa && (
                      <p className={`font-bold text-slate-800 leading-snug sm:leading-relaxed ${ts.ja}`}>
                        {!showEn && !showMn ? `問${entry.num}. ` : ""}
                        {entry.question.ja}
                      </p>
                    )}
                    {showRomaji && entry.question.romaji && (
                      <p className={`text-slate-500 leading-snug sm:leading-relaxed ${ts.explain}`}>
                        {entry.question.romaji}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 mb-1">
                      ⚠️ Danger Prediction · 2 points
                    </div>
                    {(showEn || !anyLang) && (
                      <p className={`font-bold text-[#111827] leading-snug sm:leading-relaxed ${ts.ja}`}>
                        Question {entry.num}. {entry.hazard.en}
                      </p>
                    )}
                    {showMn && (
                      <p className={`font-mn font-bold text-slate-800 leading-snug sm:leading-relaxed ${ts.sub}`}>
                        {entry.hazard.mn}
                      </p>
                    )}
                    {showJa && (
                      <p className={`font-bold text-slate-800 leading-snug sm:leading-relaxed ${ts.ja}`}>
                        {entry.hazard.ja}
                      </p>
                    )}
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  speak(entry.kind === "regular" ? entry.question.ja : entry.hazard.ja, "ja-JP")
                }
                aria-label="Унших (Япон)"
                className="shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-sm sm:text-base"
              >
                🔊
              </button>
            </div>

            {/* Illustration */}
            {entry.kind === "regular" && entry.question.image && (
              <div className={`my-2 sm:my-3 ${entry.question.image.endsWith(".svg") ? "max-w-[140px] sm:max-w-[180px]" : "max-w-md mx-auto"}`}>
                <QuestionImage
                  src={entry.question.image}
                  className={entry.question.image.endsWith(".svg") ? "!bg-transparent !rounded-none !mb-0" : "!mb-0"}
                  imgClassName="max-h-40 sm:max-h-64 object-contain"
                />
              </div>
            )}
            {entry.kind === "hazard" && entry.image && (
              <div className="my-2 sm:my-3 max-w-md mx-auto">
                <QuestionImage
                  src={entry.image}
                  className="!mb-0"
                  imgClassName="max-h-36 sm:max-h-60 object-contain"
                />
              </div>
            )}

            {/* Hazard 3 sub-statements */}
            {entry.kind === "hazard" && (
              <div className="space-y-2 sm:space-y-3 mt-2 sm:mt-4">
                {entry.hazard.statements.map((st, sIdx) => {
                  const subIndex = sIdx as 0 | 1 | 2;
                  const chosen = hazAns[entry.num]?.[subIndex] ?? null;
                  return (
                    <div
                      key={sIdx}
                      className="rounded-lg border border-slate-300 bg-slate-50 p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3"
                    >
                      <div className="space-y-0.5 sm:space-y-1 flex-1">
                        {(showEn || !anyLang) && (
                          <p className="font-semibold text-slate-900 text-xs sm:text-sm">
                            ({sIdx + 1}) {st.en}
                          </p>
                        )}
                        {showMn && (
                          <p className="font-mn text-slate-800 text-xs sm:text-sm">
                            {!showEn && anyLang ? `(${sIdx + 1}) ` : ""}
                            {st.mn}
                          </p>
                        )}
                        {showJa && <p className="text-slate-700 text-xs sm:text-sm">{st.ja}</p>}
                        {showRomaji && st.romaji && (
                          <p className="text-slate-500 text-xs">{st.romaji}</p>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => answerHazard(entry.num, subIndex, true)}
                          className={`flex-1 sm:flex-none sm:w-16 py-1.5 sm:py-2 rounded-md border text-base sm:text-lg font-extrabold transition-colors ${
                            chosen === true
                              ? "bg-blue-100 border-blue-600 text-[#2563EB] ring-2 ring-blue-500"
                              : "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-500 text-[#2563EB]"
                          }`}
                        >
                          O
                        </button>
                        <button
                          type="button"
                          onClick={() => answerHazard(entry.num, subIndex, false)}
                          className={`flex-1 sm:flex-none sm:w-16 py-1.5 sm:py-2 rounded-md border text-base sm:text-lg font-extrabold transition-colors ${
                            chosen === false
                              ? "bg-red-100 border-red-600 text-[#DC2626] ring-2 ring-red-500"
                              : "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-500 text-[#DC2626]"
                          }`}
                        >
                          X
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Regular Question Big O / X Buttons (exact style from screenshot 1) */}
          {entry.kind === "regular" && (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-2.5 sm:mt-6 shrink-0">
              <button
                type="button"
                onClick={() => answerRegular(entry.num, true)}
                className={`py-2.5 sm:py-3.5 rounded-md border text-2xl sm:text-3xl font-bold transition-all active:scale-[0.99] ${
                  regAns[entry.num] === true
                    ? "bg-blue-100 border-blue-600 text-[#2563EB] ring-2 ring-blue-500"
                    : "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-500 text-[#2563EB]"
                }`}
              >
                O
              </button>
              <button
                type="button"
                onClick={() => answerRegular(entry.num, false)}
                className={`py-2.5 sm:py-3.5 rounded-md border text-2xl sm:text-3xl font-bold transition-all active:scale-[0.99] ${
                  regAns[entry.num] === false
                    ? "bg-red-100 border-red-600 text-[#DC2626] ring-2 ring-red-500"
                    : "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-500 text-[#DC2626]"
                }`}
              >
                X
              </button>
            </div>
          )}
        </div>

        {/* Prev / Next Navigation Footer */}
        <div className="flex items-center justify-between gap-2 mt-2 sm:mt-3 shrink-0">
          <button
            type="button"
            onClick={goPrev}
            disabled={idx === 0}
            className="font-mn whitespace-nowrap px-3.5 sm:px-4 py-2 rounded-lg bg-white border border-slate-400 text-slate-800 font-bold text-xs sm:text-sm hover:bg-slate-100 disabled:opacity-40"
          >
            ← Өмнөх
          </button>
          <span className="font-mn text-xs font-bold text-slate-600 whitespace-nowrap">
            {idx + 1} / {exam.entries.length}
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={idx === exam.entries.length - 1}
            className="font-mn whitespace-nowrap px-3.5 sm:px-4 py-2 rounded-lg bg-white border border-slate-400 text-slate-800 font-bold text-xs sm:text-sm hover:bg-slate-100 disabled:opacity-40"
          >
            Дараагийн →
          </button>
        </div>
      </div>

      {quitOpen && (
        <QuitDialog
          onContinue={() => setQuitOpen(false)}
          onRestart={() => {
            setQuitOpen(false);
            startExam(exam.category, exam.no);
          }}
          onQuit={() => {
            stop();
            setQuitOpen(false);
            setScreen("menu");
          }}
        />
      )}
    </div>
  );
}
