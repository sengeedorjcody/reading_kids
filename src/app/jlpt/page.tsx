"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  JLPT_CATEGORY_META,
  type JlptCategory,
  type JlptDataset,
  type JlptLevel,
  type JlptPaper,
  type JlptQuestion,
} from "@/types/jlpt";
import JlptExamView, { type ExamStyle } from "@/components/jlpt/JlptExamView";
import JlptResultView from "@/components/jlpt/JlptResultView";

type Screen = "menu" | "exam" | "result";

const CATEGORIES: JlptCategory[] = ["moji", "goi", "bunpou", "dokkai", "choukai"];

const WRONG_KEY_PREFIX = "jlptWrongIds.v1.";
const SCORES_KEY_PREFIX = "jlptPaperScores.v1.";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage errors
  }
}

export default function JlptPage() {
  const [level, setLevel] = useState<JlptLevel>("N5");
  const [datasets, setDatasets] = useState<Partial<Record<JlptLevel, JlptDataset>>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [screen, setScreen] = useState<Screen>("menu");
  const [selectedCat, setSelectedCat] = useState<JlptCategory | "all">("all");
  const [examStyle, setExamStyle] = useState<ExamStyle>("practice");

  // Active session state
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionPaperId, setSessionPaperId] = useState<string | null>(null);
  const [sessionStyle, setSessionStyle] = useState<ExamStyle>("practice");
  const [sessionDurationSec, setSessionDurationSec] = useState<number | undefined>(undefined);
  const [sessionQuestions, setSessionQuestions] = useState<JlptQuestion[]>([]);
  const [lastAnswers, setLastAnswers] = useState<Record<string, number>>({});
  const [lastElapsedSec, setLastElapsedSec] = useState(0);

  // Persisted progress
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [paperScores, setPaperScores] = useState<Record<string, number>>({});

  // Load dataset for active level
  useEffect(() => {
    let cancelled = false;
    setWrongIds(loadJson<string[]>(`${WRONG_KEY_PREFIX}${level}`, []));
    setPaperScores(loadJson<Record<string, number>>(`${SCORES_KEY_PREFIX}${level}`, {}));

    if (datasets[level]) {
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(`/jlpt/data/${level.toLowerCase()}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<JlptDataset>;
      })
      .then((data) => {
        if (cancelled) return;
        setDatasets((prev) => ({ ...prev, [level]: data }));
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(`Өгөгдөл ачааллахад алдаа гарлаа: ${err.message}`);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [level, datasets]);

  const dataset = datasets[level];

  const questionsById = useMemo(() => {
    const map = new Map<string, JlptQuestion>();
    if (dataset) {
      for (const q of dataset.questions) map.set(q.id, q);
    }
    return map;
  }, [dataset]);

  const visiblePapers = useMemo(() => {
    if (!dataset) return [];
    if (selectedCat === "all") return dataset.papers;
    return dataset.papers.filter((p) => p.category === selectedCat);
  }, [dataset, selectedCat]);

  const completedPapersCount = useMemo(() => {
    if (!dataset) return 0;
    return dataset.papers.filter((p) => paperScores[p.id] !== undefined).length;
  }, [dataset, paperScores]);

  function launchSession(opts: {
    title: string;
    paperId?: string | null;
    style: ExamStyle;
    durationSec?: number;
    questions: JlptQuestion[];
  }) {
    if (opts.questions.length === 0) return;
    setSessionTitle(opts.title);
    setSessionPaperId(opts.paperId ?? null);
    setSessionStyle(opts.style);
    setSessionDurationSec(opts.durationSec);
    setSessionQuestions(opts.questions);
    setLastAnswers({});
    setLastElapsedSec(0);
    setScreen("exam");
  }

  function startFullMock() {
    if (!dataset) return;
    const picked: JlptQuestion[] = [];
    // Balanced 40-question JLPT Mock: 8 per section (Moji, Goi, Bunpou, Dokkai, Choukai)
    for (const cat of CATEGORIES) {
      const pool = dataset.questions.filter((q) => q.category === cat);
      if (cat === "dokkai") {
        // Keep reading passage questions grouped cleanly by picking random papers/passages
        const byPassage = new Map<string, JlptQuestion[]>();
        for (const q of pool) {
          const key = q.passageText || q.id;
          if (!byPassage.has(key)) byPassage.set(key, []);
          byPassage.get(key)!.push(q);
        }
        const groups = shuffle(Array.from(byPassage.values()));
        const dokPicked: JlptQuestion[] = [];
        for (const g of groups) {
          if (dokPicked.length >= 8) break;
          dokPicked.push(...g);
        }
        picked.push(...dokPicked.slice(0, 8));
      } else {
        picked.push(...shuffle(pool).slice(0, 8));
      }
    }
    launchSession({
      title: `JLPT ${level} Бүрэн Mock Шалгалт`,
      paperId: null,
      style: "exam",
      durationSec: 45 * 60,
      questions: picked,
    });
  }

  function startQuickMix() {
    if (!dataset) return;
    const picked: JlptQuestion[] = [];
    for (const cat of CATEGORIES) {
      const pool = dataset.questions.filter((q) => q.category === cat);
      picked.push(...shuffle(pool).slice(0, 3));
    }
    launchSession({
      title: `JLPT ${level} Шуурхай Холимог (15 асуулт)`,
      paperId: null,
      style: "practice",
      questions: picked,
    });
  }

  function startWrongReview() {
    if (!dataset) return;
    const qs = wrongIds
      .map((id) => questionsById.get(id))
      .filter((q): q is JlptQuestion => Boolean(q));
    if (qs.length === 0) return;
    launchSession({
      title: `JLPT ${level} Алдаагаа давтах (${qs.length})`,
      paperId: null,
      style: "practice",
      questions: shuffle(qs),
    });
  }

  function startPaper(paper: JlptPaper) {
    const qs = paper.questionIds
      .map((id) => questionsById.get(id))
      .filter((q): q is JlptQuestion => Boolean(q));
    launchSession({
      title: paper.nameMn,
      paperId: paper.id,
      style: examStyle,
      durationSec: examStyle === "exam" ? paper.expectedDurationMin * 60 : undefined,
      questions: qs,
    });
  }

  function handleFinish(res: { answers: Record<string, number>; elapsedSec: number }) {
    setLastAnswers(res.answers);
    setLastElapsedSec(res.elapsedSec);

    // Update wrongIds in localStorage
    const nextWrong = new Set(wrongIds);
    let correct = 0;
    for (const q of sessionQuestions) {
      const ans = res.answers[q.id];
      if (ans === q.correctIndex) {
        correct++;
        nextWrong.delete(q.id);
      } else {
        nextWrong.add(q.id);
      }
    }
    const wrongArr = Array.from(nextWrong);
    setWrongIds(wrongArr);
    saveJson(`${WRONG_KEY_PREFIX}${level}`, wrongArr);

    // Update paper best score
    if (sessionPaperId && sessionQuestions.length > 0) {
      const pct = Math.round((correct / sessionQuestions.length) * 100);
      const prev = paperScores[sessionPaperId] ?? -1;
      if (pct > prev) {
        const nextScores = { ...paperScores, [sessionPaperId]: pct };
        setPaperScores(nextScores);
        saveJson(`${SCORES_KEY_PREFIX}${level}`, nextScores);
      }
    }

    setScreen("result");
  }

  // Active Exam Screen
  if (screen === "exam" && sessionQuestions.length > 0) {
    return (
      <JlptExamView
        title={sessionTitle}
        examStyle={sessionStyle}
        durationSec={sessionDurationSec}
        questions={sessionQuestions}
        onFinish={handleFinish}
        onQuit={() => setScreen("menu")}
      />
    );
  }

  // Result Screen
  if (screen === "result" && sessionQuestions.length > 0) {
    return (
      <JlptResultView
        title={sessionTitle}
        questions={sessionQuestions}
        answers={lastAnswers}
        elapsedSec={lastElapsedSec}
        onRetryWrong={(wrongQs) =>
          launchSession({
            title: `${sessionTitle} — Алдаа давтах`,
            paperId: null,
            style: "practice",
            questions: wrongQs,
          })
        }
        onRetake={() =>
          launchSession({
            title: sessionTitle,
            paperId: sessionPaperId,
            style: sessionStyle,
            durationSec: sessionDurationSec,
            questions: sessionQuestions,
          })
        }
        onBackToMenu={() => setScreen("menu")}
      />
    );
  }

  // Menu Screen
  return (
    <div className="min-h-screen pb-28 text-white">
      <div className="mx-auto max-w-4xl px-4 pt-5 space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-lg transition"
              title="Нүүр хуудас"
            >
              ←
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                🎌 JLPT Mock Шалгалт
              </h1>
              <p className="text-xs text-slate-300">
                N5・N4 бүх төрлийн тест + 🎧 жинхэнэ сонсголын аудио
              </p>
            </div>
          </div>

          {/* N5 / N4 Level Switcher */}
          <div className="flex rounded-2xl bg-white/10 p-1 border border-white/10">
            {(["N5", "N4"] as JlptLevel[]).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => {
                  setLevel(lv);
                  setSelectedCat("all");
                }}
                className={`px-4 py-2 rounded-xl text-sm font-black transition ${
                  level === lv
                    ? lv === "N5"
                      ? "bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg"
                      : "bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>

        {/* Loading / Error State */}
        {loading && (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center space-y-3">
            <div className="text-3xl animate-bounce">📚</div>
            <div className="text-sm font-semibold text-slate-300">
              JLPT {level} тестүүдийг ачааллаж байна...
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-400/40 bg-rose-950/40 p-5 text-center text-sm text-rose-200">
            {error}
          </div>
        )}

        {!loading && !error && dataset && (
          <>
            {/* Stats Strip */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 text-center">
                <div className="text-xl sm:text-2xl font-black text-sky-300">
                  {dataset.counts.total}
                </div>
                <div className="text-[11px] text-slate-400">Нийт асуулт</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 text-center">
                <div className="text-xl sm:text-2xl font-black text-emerald-300">
                  {completedPapersCount}/{dataset.papers.length}
                </div>
                <div className="text-[11px] text-slate-400">Өгсөн тест</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 text-center">
                <div className="text-xl sm:text-2xl font-black text-amber-300">
                  {dataset.counts.choukai} 🎧
                </div>
                <div className="text-[11px] text-slate-400">Сонсголын аудио</div>
              </div>
            </div>

            {/* Hero Quick-Start Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Full Mock Exam */}
              <button
                type="button"
                onClick={startFullMock}
                className="sm:col-span-2 text-left rounded-3xl border border-sky-400/30 bg-gradient-to-br from-sky-600/30 via-indigo-600/25 to-purple-700/30 hover:from-sky-500/40 hover:to-purple-600/40 p-5 transition active:scale-[0.99] shadow-xl shadow-indigo-950/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/30 px-3 py-1 text-xs font-bold text-sky-200">
                    🏆 ЖИНХЭНЭ MOCK ШАЛГАЛТ
                  </span>
                  <span className="text-xs font-mono text-slate-300">
                    ⏱ 45 мин • 40 асуулт
                  </span>
                </div>
                <h2 className="mt-3 text-lg sm:text-xl font-black text-white">
                  JLPT {level} Бүрэн Mock Шалгалт эхлүүлэх
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-200/80">
                  Ханз (8) + Үгийн сан (8) + Дүрэм (8) + Уншлага (8) + 🎧 Сонсгол (8) — бүх 5 хэсэг нэг дор!
                </p>
              </button>

              {/* Quick Mix + Wrong Review stacked */}
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={startQuickMix}
                  className="flex-1 text-left rounded-2xl border border-emerald-400/30 bg-emerald-600/20 hover:bg-emerald-500/30 p-4 transition active:scale-[0.99]"
                >
                  <div className="text-xs font-bold text-emerald-300">
                    ⚡ ШУУРХАЙ ДАСГАЛ
                  </div>
                  <div className="mt-1 text-sm font-black text-white">
                    Холимог 15 асуулт
                  </div>
                  <div className="text-[11px] text-slate-300">
                    5 төрлөөс тус бүр 3 асуулт
                  </div>
                </button>

                <button
                  type="button"
                  disabled={wrongIds.length === 0}
                  onClick={startWrongReview}
                  className="flex-1 text-left rounded-2xl border border-amber-400/30 bg-amber-600/20 hover:bg-amber-500/30 disabled:opacity-40 disabled:hover:bg-amber-600/20 p-4 transition active:scale-[0.99]"
                >
                  <div className="text-xs font-bold text-amber-300">
                    🔁 АЛДААГАА ДАВТАХ
                  </div>
                  <div className="mt-1 text-sm font-black text-white">
                    {wrongIds.length > 0
                      ? `${wrongIds.length} алдсан асуулт`
                      : "Алдсан асуулт алга"}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Зөв хариулахад жагсаалтаас хасагдана
                  </div>
                </button>
              </div>
            </div>

            {/* Category Filter + Practice/Exam Mode Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedCat("all")}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    selectedCat === "all"
                      ? "bg-white text-slate-900"
                      : "bg-white/10 text-slate-200 hover:bg-white/20"
                  }`}
                >
                  Бүгд ({dataset.papers.length})
                </button>
                {CATEGORIES.map((cat) => {
                  const meta = JLPT_CATEGORY_META[cat];
                  const active = selectedCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCat(cat)}
                      className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition flex items-center gap-1 ${
                        active
                          ? `bg-gradient-to-r ${meta.bg} text-white shadow`
                          : "bg-white/10 text-slate-200 hover:bg-white/20"
                      }`}
                    >
                      <span>{meta.icon}</span>
                      <span>{meta.ja}</span>
                      <span className="opacity-75">({dataset.counts[cat]})</span>
                    </button>
                  );
                })}
              </div>

              {/* Exam vs Practice toggle for papers */}
              <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setExamStyle("practice")}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    examStyle === "practice"
                      ? "bg-emerald-500 text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  📖 Дасгал
                </button>
                <button
                  type="button"
                  onClick={() => setExamStyle("exam")}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    examStyle === "exam"
                      ? "bg-indigo-500 text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  ⏱ Шалгалт
                </button>
              </div>
            </div>

            {/* Paper Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {visiblePapers.map((paper) => {
                const meta = JLPT_CATEGORY_META[paper.category];
                const best = paperScores[paper.id];
                return (
                  <button
                    key={paper.id}
                    type="button"
                    onClick={() => startPaper(paper)}
                    className="group text-left rounded-2xl border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] hover:border-white/25 p-4 transition active:scale-[0.99] flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${meta.bg} text-lg shadow`}
                      >
                        {meta.icon}
                      </span>

                      {best !== undefined ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            best >= 60
                              ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/30"
                              : "bg-amber-500/25 text-amber-200 border border-amber-400/30"
                          }`}
                        >
                          {best >= 60 ? "✓" : "•"} {best}%
                        </span>
                      ) : (
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-slate-300">
                          Шинэ
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="text-sm font-bold text-white group-hover:text-sky-200 transition">
                        {paper.nameMn}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {meta.descMn}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-300 pt-2 border-t border-white/10">
                      <span>{paper.questionIds.length} асуулт</span>
                      <span>⏱ {paper.expectedDurationMin} мин</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
