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
    showImage,
    setShowImage,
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

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const questionAreaRef = useRef<HTMLDivElement | null>(null);

  function handleTouchStart(e: React.TouchEvent) {
    if (e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }

  function handleTouchEnd(e: React.TouchEvent) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    // Horizontal swipe: left → next, right → prev
    if (absX >= 48 && absX > absY * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
      return;
    }

    // Vertical swipe: up → next, down → prev (when not scrolling inside overflowing content)
    if (absY >= 56 && absY > absX * 1.2) {
      const el = questionAreaRef.current;
      if (dy < 0) {
        const atBottom = !el || el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
        if (atBottom) goNext();
      } else {
        const atTop = !el || el.scrollTop <= 4;
        if (atTop) goPrev();
      }
    }
  }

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
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => stepTextSize(-1)}
        disabled={textSize === TEXT_SIZES[0]}
        aria-label="Текстийг жижигрүүлэх"
        className="px-2 py-1 rounded-full text-xs font-extrabold bg-white/10 text-white/80 disabled:opacity-30"
      >
        A-
      </button>
      <button
        type="button"
        onClick={() => stepTextSize(1)}
        disabled={textSize === TEXT_SIZES[TEXT_SIZES.length - 1]}
        aria-label="Текстийг томруулах"
        className="px-2 py-1 rounded-full text-xs font-extrabold bg-white/10 text-white/80 disabled:opacity-30"
      >
        A+
      </button>
      {(
        [
          ["JP", showJa, setShowJa],
          ["Romaji", showRomaji, setShowRomaji],
          ["MN", showMn, setShowMn],
          ["EN", showEn, setShowEn],
          ["🖼", showImage, setShowImage],
        ] as const
      ).map(([label, active, setter]) => (
        <button
          key={label}
          type="button"
          onClick={() => setter(!active)}
          className={`px-2.5 py-1 rounded-full text-xs font-extrabold transition-colors ${
            active ? "bg-white text-slate-900" : "bg-white/10 text-white/60"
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
      <div className="min-h-screen px-4 py-6 max-w-4xl mx-auto text-white pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link href="/driving-test" className="font-mn text-white/60 text-sm font-bold hover:text-white">
            ← Жолооны тест рүү буцах
          </Link>
          {langToolbar}
        </div>

        {/* Karimen Exam List */}
        <section className="mb-10">
          <div className="text-xs font-extrabold tracking-widest uppercase text-sky-400 mb-1">
            PRACTICE EXAM LIST
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mb-1">Karimen Exam List</h1>
          <p className="font-mn text-sm text-white/60 font-bold mb-4">
            Түр үнэмлэхийн шалгалт · 50 асуулт · 30 минут · 45/50 (90%) тэнцэнэ
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {karimenList.map((n) => {
              const best = bestScores[`karimen-${n}`];
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => startExam("karimen", n)}
                  className="flex items-center justify-between gap-2 text-left rounded-2xl px-4 py-3.5 bg-white/10 hover:bg-white/15 border border-white/10 active:scale-[0.98] transition-all"
                >
                  <span className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                    <span aria-hidden="true">📝</span>
                    <span>Exam {n}</span>
                  </span>
                  {best && (
                    <span
                      className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                        best.passed ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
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
          <div className="text-xs font-extrabold tracking-widest uppercase text-orange-400 mb-1">
            PRACTICE EXAM LIST
          </div>
          <h2 className="text-2xl sm:text-3xl font-black mb-1">Honmen Exam List</h2>
          <p className="font-mn text-sm text-white/60 font-bold mb-4">
            Үндсэн үнэмлэхийн шалгалт · 95 асуулт (90 энгийн + 5 аюул таамаглах × 2 оноо) · 50 минут · 90/100 тэнцэнэ
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {honmenList.map((n) => {
              const best = bestScores[`honmen-${n}`];
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => startExam("honmen", n)}
                  className="flex items-center justify-between gap-2 text-left rounded-2xl px-4 py-3.5 bg-white/10 hover:bg-white/15 border border-white/10 active:scale-[0.98] transition-all"
                >
                  <span className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                    <span aria-hidden="true">📝</span>
                    <span>Exam {n}</span>
                  </span>
                  {best && (
                    <span
                      className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                        best.passed ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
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
    );
  }

  if (!exam) return null;

  // ── RESULT SCREEN ───────────────────────────────────────────────────────────
  if (screen === "result") {
    let score = 0;
    const wrongEntries: ExamEntry[] = [];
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
      <div className="min-h-screen px-4 py-6 max-w-2xl mx-auto text-white pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <button
            type="button"
            onClick={() => setScreen("menu")}
            className="font-mn text-sm font-bold text-white/70 hover:text-white"
          >
            ← Шалгалтын жагсаалт
          </button>
          {langToolbar}
        </div>

        <div className="text-center mb-5">
          <div className="text-5xl mb-2">{passed ? "🎉" : "💪"}</div>
          <div className="text-sm font-bold text-white/60 mb-1">{exam.title}</div>
          <div className="text-4xl font-black">
            {score} / {exam.maxScore}
          </div>
          <div className={`font-mn font-bold mt-1 ${passed ? "text-emerald-400" : "text-rose-400"}`}>
            {passed ? "Тэнцлээ! (合格)" : `Тэнцэхийн тулд ${exam.passScore}/${exam.maxScore} хэрэгтэй`}
          </div>
          <div className="font-mn text-white/50 text-xs font-bold mt-1">
            Хариулсан: {answeredCount}/{exam.entries.length} · ⏱ {fmtCountdown(usedSec)}
          </div>
        </div>

        <div className="flex gap-2 mb-5">
          <button
            type="button"
            onClick={() => setScreen("menu")}
            className="font-mn flex-1 rounded-2xl py-3 font-black bg-white/10 active:scale-95 transition-transform"
          >
            Цэс
          </button>
          <button
            type="button"
            onClick={() => startExam(exam.category, exam.no)}
            className="font-mn flex-1 rounded-2xl py-3 font-black bg-gradient-to-r from-orange-500 to-rose-500 active:scale-95 transition-transform"
          >
            Дахин өгөх
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setReviewFilter("wrong")}
            className={`font-mn px-4 py-2 rounded-xl text-sm font-bold ${
              reviewFilter === "wrong" ? "bg-rose-500 text-white" : "bg-white/10 text-white/70"
            }`}
          >
            Алдсан / Хариулаагүй ({wrongEntries.length})
          </button>
          <button
            type="button"
            onClick={() => setReviewFilter("all")}
            className={`font-mn px-4 py-2 rounded-xl text-sm font-bold ${
              reviewFilter === "all" ? "bg-white text-slate-900" : "bg-white/10 text-white/70"
            }`}
          >
            Бүх асуулт ({exam.entries.length})
          </button>
        </div>

        {shownList.length === 0 ? (
          <div className="font-mn rounded-2xl bg-white/10 p-6 text-center text-emerald-300 font-bold">
            Бүх асуултад зөв хариулсан байна! 🎉
          </div>
        ) : (
          <div className="grid gap-3">
            {shownList.map((entry) => {
              const ok = isEntryCorrect(entry, regAns, hazAns);
              if (entry.kind === "regular") {
                const q = entry.question;
                const mine = regAns[entry.num];
                return (
                  <div key={entry.num} className="rounded-2xl bg-white text-slate-800 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-black text-slate-400">Question {entry.num}</span>
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span className="font-mn text-slate-500">
                          Та:{" "}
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

                    {q.image && (
                      <div
                        className={`my-2 ${
                          /\/(signal|mark|diag|compare)-/.test(q.image)
                            ? "max-w-[260px]"
                            : q.image.endsWith(".svg")
                            ? "max-w-[130px]"
                            : "max-w-xs"
                        }`}
                      >
                        <QuestionImage
                          src={q.image}
                          className={q.image.endsWith(".svg") ? "!bg-transparent !rounded-none" : ""}
                          imgClassName="object-contain"
                        />
                      </div>
                    )}

                    {showJa && <p className="font-bold leading-relaxed text-sm">{q.ja}</p>}
                    {showRomaji && q.romaji && (
                      <p className="text-xs text-sky-700 mt-0.5 leading-relaxed">{q.romaji}</p>
                    )}
                    {showMn && <p className="font-mn text-sm text-slate-700 mt-1">{q.mn}</p>}
                    {showEn && <p className="text-sm text-slate-500 mt-0.5">{q.en}</p>}

                    {(q.explainMn || q.explainEn || q.explainJa) && (
                      <div className="mt-2 pt-2 border-t border-slate-100 text-xs space-y-1 text-slate-500">
                        {showMn && q.explainMn && <p className="font-mn">💡 {q.explainMn}</p>}
                        {showEn && q.explainEn && <p>💡 {q.explainEn}</p>}
                        {showJa && q.explainJa && <p>{q.explainJa}</p>}
                      </div>
                    )}
                  </div>
                );
              }

              const h = entry.hazard;
              const mine = hazAns[entry.num] ?? [null, null, null];
              return (
                <div key={entry.num} className="rounded-2xl bg-white text-slate-800 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-black text-amber-600">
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

                  {entry.image && (
                    <div className="my-2 max-w-xs">
                      <QuestionImage src={entry.image} imgClassName="object-contain" />
                    </div>
                  )}

                  {showJa && <p className="font-bold text-sm">{h.ja}</p>}
                  {showMn && <p className="font-mn text-sm text-slate-700 mt-0.5">{h.mn}</p>}
                  {showEn && <p className="text-sm text-slate-500 mt-0.5">{h.en}</p>}

                  <div className="space-y-1.5 mt-2">
                    {h.statements.map((st, sIdx) => {
                      const myVal = mine[sIdx];
                      const subOk = myVal === st.answer;
                      return (
                        <div
                          key={sIdx}
                          className={`text-xs p-2 rounded-xl border ${
                            subOk
                              ? "bg-emerald-50 border-emerald-200"
                              : "bg-rose-50 border-rose-200"
                          }`}
                        >
                          <div className="flex justify-between gap-2">
                            <span className="font-bold">({sIdx + 1})</span>
                            <span className="font-mn">
                              Та: <strong>{myVal === null ? "—" : myVal ? "O" : "X"}</strong> · Зөв:{" "}
                              <strong className={st.answer ? "text-blue-600" : "text-red-600"}>
                                {st.answer ? "O" : "X"}
                              </strong>
                            </span>
                          </div>
                          {showMn && <p className="font-mn mt-0.5">{st.mn}</p>}
                          {showEn && <p className="mt-0.5 text-slate-600">{st.en}</p>}
                          {showJa && <p className="mt-0.5">{st.ja}</p>}
                        </div>
                      );
                    })}
                  </div>

                  {(h.explainMn || h.explainEn || h.explainJa) && (
                    <div className="mt-2 pt-2 border-t border-slate-100 text-xs space-y-1 text-slate-500">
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
    );
  }

  // ── EXAM RUNNER SCREEN (dark navy driving-test style + blue O / red X) ─────
  const entry = exam.entries[idx];
  const anyLang = showJa || showRomaji || showMn || showEn;
  const lowTime = remaining <= 5 * 60;
  const progressPct = ((idx + 1) / exam.entries.length) * 100;

  return (
    <div className="h-[100dvh] sm:h-auto sm:min-h-screen text-white flex flex-col overflow-hidden sm:overflow-visible">
      <div className="max-w-xl sm:max-w-2xl w-full mx-auto px-3 sm:px-5 pt-2.5 sm:pt-4 pb-3 flex-1 min-h-0 flex flex-col">
        {/* Top bar (matches /driving-test) */}
        <div className="flex items-center justify-between gap-2 mb-2 shrink-0 flex-wrap">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuitOpen(true)}
              className="font-mn text-sm sm:text-base font-extrabold text-white/85 hover:text-white whitespace-nowrap py-0.5"
            >
              ✕ Гарах
            </button>
            <span className="text-sm sm:text-base font-extrabold text-white/85 whitespace-nowrap">
              {idx + 1} / {exam.entries.length} ·{" "}
              <span className={lowTime ? "text-rose-400 animate-pulse" : ""}>
                ⏱ {fmtCountdown(remaining)}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {langToolbar}
            <button
              type="button"
              onClick={() => scoreExam(exam, regAns, hazAns)}
              className="px-3.5 py-1 rounded-full bg-[#3374AC] hover:bg-[#2A6294] active:scale-95 text-white font-extrabold text-xs sm:text-sm transition-all"
            >
              Score
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mb-2.5 shrink-0">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-rose-500 transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Prev / Next bar at top (exact /driving-test layout) */}
        <div className="flex items-center gap-2 mb-2.5 shrink-0">
          <button
            type="button"
            onClick={goPrev}
            disabled={idx === 0}
            className="font-mn whitespace-nowrap px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-extrabold text-sm disabled:opacity-35 active:scale-95 transition-all"
          >
            ← Өмнөх
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={idx === exam.entries.length - 1}
            className="font-mn flex-1 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-extrabold text-sm disabled:opacity-35 active:scale-95 transition-all"
          >
            Дараагийн →
          </button>
        </div>

        {/* Collapsible Number Selector (auto-collapsed on mobile, expanded on desktop) */}
        <div className="rounded-2xl bg-white/10 border border-white/10 px-3 py-1.5 sm:p-2.5 mb-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowNumbers((v) => !v)}
            className="w-full flex items-center justify-between sm:hidden"
          >
            <span className="font-mn text-xs font-bold text-white/75">
              Хариулсан: {answeredCount} / {exam.entries.length}
            </span>
            <span className="font-mn text-xs font-bold text-sky-300">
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
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[11px] sm:text-xs font-extrabold flex items-center justify-center border transition-colors ${
                    active
                      ? "bg-white text-slate-900 border-white scale-105"
                      : done
                      ? "bg-sky-500/30 text-sky-200 border-sky-400"
                      : "bg-white/5 text-white/70 border-white/20 hover:bg-white/15"
                  }`}
                >
                  {e.num}
                </button>
              );
            })}
          </div>
        </div>

        {/* Transparent Question Area (stretches to fill height, white text on dark background) */}
        <div
          ref={questionAreaRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="text-white px-1 py-2 sm:p-2 flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain touch-pan-y"
        >
          {/* Top row: label + audio button */}
          <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
            <span className="text-xs font-black text-white/50">
              {exam.title} · Q{entry.num}
              {entry.kind === "hazard" ? " · ⚠️ 2 оноо" : ""}
            </span>
            <button
              type="button"
              onClick={() =>
                speak(entry.kind === "regular" ? entry.question.ja : entry.hazard.ja, "ja-JP")
              }
              aria-label="Унших (Япон)"
              className="shrink-0 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-base"
            >
              🔊
            </button>
          </div>

          {/* Illustration on top (always shown for figure-dependent & hazard questions even if 🖼 toggle is off) */}
          {entry.kind === "regular" && entry.question.image && (
            showImage || entry.question.requiresImage ? (
              <div
                className={`mb-3 shrink-0 ${
                  /\/(signal|mark|diag|compare)-/.test(entry.question.image)
                    ? "max-w-[260px] sm:max-w-[300px] mx-auto"
                    : entry.question.image.endsWith(".svg")
                    ? "max-w-[155px] sm:max-w-[185px] mx-auto bg-white/95 p-2 rounded-2xl"
                    : "w-full"
                }`}
              >
                <QuestionImage
                  src={entry.question.image}
                  className={entry.question.image.endsWith(".svg") ? "!bg-transparent !rounded-none !mb-0" : "!bg-transparent !mb-0"}
                  imgClassName="max-h-48 sm:max-h-64 object-contain rounded-2xl"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowImage(true)}
                className="font-mn self-start mb-2.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-white/75"
              >
                🖼 Зураг харах
              </button>
            )
          )}
          {entry.kind === "hazard" && entry.image && (
            <div className="mb-3 shrink-0">
              <QuestionImage
                src={entry.image}
                className="!bg-transparent !mb-0"
                imgClassName="max-h-40 sm:max-h-56 object-contain rounded-2xl"
              />
            </div>
          )}

          {/* Question Text (white on dark navy) */}
          <div className="space-y-1.5">
            {entry.kind === "regular" ? (
              <>
                {showJa && (
                  <p className={`font-bold text-white leading-snug ${ts.ja}`}>
                    {entry.question.ja}
                  </p>
                )}
                {showRomaji && entry.question.romaji && (
                  <p className={`text-sky-300 leading-snug ${ts.explain}`}>
                    {entry.question.romaji}
                  </p>
                )}
                {showMn && (
                  <p className={`font-mn font-bold text-white/95 leading-snug ${ts.sub}`}>
                    {entry.question.mn}
                  </p>
                )}
                {(showEn || !anyLang) && (
                  <p className={`text-white/70 leading-snug ${ts.sub}`}>
                    {entry.question.en}
                  </p>
                )}
              </>
            ) : (
              <>
                {showJa && (
                  <p className={`font-bold text-white leading-snug ${ts.ja}`}>
                    {entry.hazard.ja}
                  </p>
                )}
                {showMn && (
                  <p className={`font-mn font-bold text-white/95 leading-snug ${ts.sub}`}>
                    {entry.hazard.mn}
                  </p>
                )}
                {(showEn || !anyLang) && (
                  <p className={`text-white/70 leading-snug ${ts.sub}`}>
                    {entry.hazard.en}
                  </p>
                )}

                {/* Hazard 3 sub-statements with blue O / red X */}
                <div className="space-y-2 pt-2">
                  {entry.hazard.statements.map((st, sIdx) => {
                    const subIndex = sIdx as 0 | 1 | 2;
                    const chosen = hazAns[entry.num]?.[subIndex] ?? null;
                    return (
                      <div
                        key={sIdx}
                        className="rounded-2xl border border-white/15 bg-white/10 p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5 flex-1">
                          {showJa && <p className="font-bold text-white text-xs sm:text-sm">({sIdx + 1}) {st.ja}</p>}
                          {showMn && <p className="font-mn text-white/90 text-xs sm:text-sm">{!showJa ? `(${sIdx + 1}) ` : ""}{st.mn}</p>}
                          {(showEn || !anyLang) && <p className="text-white/65 text-xs">{st.en}</p>}
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => answerHazard(entry.num, subIndex, true)}
                            className={`flex-1 sm:flex-none sm:w-16 py-1.5 rounded-xl border text-lg font-extrabold transition-colors ${
                              chosen === true
                                ? "bg-blue-100 border-blue-500 text-[#2563EB] ring-2 ring-blue-400"
                                : "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-400 text-[#2563EB]"
                            }`}
                          >
                            O
                          </button>
                          <button
                            type="button"
                            onClick={() => answerHazard(entry.num, subIndex, false)}
                            className={`flex-1 sm:flex-none sm:w-16 py-1.5 rounded-xl border text-lg font-extrabold transition-colors ${
                              chosen === false
                                ? "bg-red-100 border-red-500 text-[#DC2626] ring-2 ring-red-400"
                                : "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-400 text-[#DC2626]"
                            }`}
                          >
                            X
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Keep current Blue O / Red X buttons cleanly below the card */}
        {entry.kind === "regular" && (
          <div className="grid grid-cols-2 gap-3 mt-3 shrink-0">
            <button
              type="button"
              onClick={() => answerRegular(entry.num, true)}
              className={`py-4 sm:py-5 rounded-2xl border text-3xl sm:text-4xl font-bold transition-all active:scale-[0.98] ${
                regAns[entry.num] === true
                  ? "bg-blue-100 border-blue-500 text-[#2563EB] ring-2 ring-blue-400"
                  : "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-400 text-[#2563EB]"
              }`}
            >
              O
            </button>
            <button
              type="button"
              onClick={() => answerRegular(entry.num, false)}
              className={`py-4 sm:py-5 rounded-2xl border text-3xl sm:text-4xl font-bold transition-all active:scale-[0.98] ${
                regAns[entry.num] === false
                  ? "bg-red-100 border-red-500 text-[#DC2626] ring-2 ring-red-400"
                  : "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-400 text-[#DC2626]"
              }`}
            >
              X
            </button>
          </div>
        )}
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
