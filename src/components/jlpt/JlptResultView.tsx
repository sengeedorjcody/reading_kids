"use client";

import { useMemo, useState } from "react";
import {
  JLPT_CATEGORY_META,
  type JlptCategory,
  type JlptQuestion,
} from "@/types/jlpt";
import JlptAudioPlayer from "./JlptAudioPlayer";

interface JlptResultViewProps {
  title: string;
  questions: JlptQuestion[];
  answers: Record<string, number>;
  elapsedSec: number;
  onRetryWrong: (wrongQuestions: JlptQuestion[]) => void;
  onRetake: () => void;
  onBackToMenu: () => void;
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m} мин ${s} сек`;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "");
}

const CATEGORIES_ORDER: JlptCategory[] = [
  "moji",
  "goi",
  "bunpou",
  "dokkai",
  "choukai",
];

export default function JlptResultView({
  title,
  questions,
  answers,
  elapsedSec,
  onRetryWrong,
  onRetake,
  onBackToMenu,
}: JlptResultViewProps) {
  const [filter, setFilter] = useState<"all" | "wrong">("wrong");

  const stats = useMemo(() => {
    let correct = 0;
    const wrongList: JlptQuestion[] = [];
    const byCat: Record<JlptCategory, { total: number; correct: number }> = {
      moji: { total: 0, correct: 0 },
      goi: { total: 0, correct: 0 },
      bunpou: { total: 0, correct: 0 },
      dokkai: { total: 0, correct: 0 },
      choukai: { total: 0, correct: 0 },
    };

    for (const q of questions) {
      byCat[q.category].total++;
      const ans = answers[q.id];
      if (ans === q.correctIndex) {
        correct++;
        byCat[q.category].correct++;
      } else {
        wrongList.push(q);
      }
    }

    const total = questions.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = pct >= 60;
    const activeCats = CATEGORIES_ORDER.filter((c) => byCat[c].total > 0);

    return { correct, total, pct, passed, wrongList, byCat, activeCats };
  }, [questions, answers]);

  const displayedQuestions =
    filter === "wrong" && stats.wrongList.length > 0
      ? stats.wrongList
      : questions;

  return (
    <div className="min-h-screen pb-28 text-white">
      <div className="mx-auto max-w-3xl px-4 pt-6 space-y-5">
        {/* Top Summary Card */}
        <div
          className={`rounded-3xl border p-6 text-center space-y-3 ${
            stats.passed
              ? "border-emerald-400/40 bg-gradient-to-b from-emerald-950/60 to-slate-900/70"
              : "border-rose-400/40 bg-gradient-to-b from-rose-950/50 to-slate-900/70"
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {title}
          </div>

          <div className="text-5xl">{stats.passed ? "🎉" : "📚"}</div>

          <div className="inline-block rounded-full px-4 py-1 text-sm font-bold tracking-wide bg-white/10">
            {stats.passed ? "合格・ТЭНЦЛЭЭ!" : "不合格・ДАХИН БЭЛДЭЭРЭЙ"}
          </div>

          <div className="flex items-baseline justify-center gap-2 pt-1">
            <span className="text-5xl font-black text-white">{stats.pct}%</span>
            <span className="text-lg font-semibold text-slate-300">
              ({stats.correct} / {stats.total})
            </span>
          </div>

          <div className="text-xs text-slate-400">
            Зарцуулсан хугацаа: {fmtTime(elapsedSec)} • Тэнцэх босго: 60%
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-2.5 pt-3">
            {stats.wrongList.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryWrong(stats.wrongList)}
                className="rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition"
              >
                🔁 Алдсан {stats.wrongList.length} асуултыг давтах
              </button>
            )}
            <button
              type="button"
              onClick={onRetake}
              className="rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/40 px-4 py-2.5 text-sm font-bold text-sky-100 transition"
            >
              ↺ Дахин өгөх
            </button>
            <button
              type="button"
              onClick={onBackToMenu}
              className="rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2.5 text-sm font-bold text-white transition"
            >
              ← Цэс рүү буцах
            </button>
          </div>
        </div>

        {/* Section-by-Section Breakdown (shown if multi-category) */}
        {stats.activeCats.length > 1 && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-200">
              📊 Хэсэг тус бүрийн үр дүн
            </h3>
            <div className="space-y-2.5">
              {stats.activeCats.map((cat) => {
                const meta = JLPT_CATEGORY_META[cat];
                const { correct, total } = stats.byCat[cat];
                const p = Math.round((correct / total) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">
                        {meta.icon} {meta.ja} ({meta.mn})
                      </span>
                      <span className="font-mono text-slate-300">
                        {correct}/{total} ({p}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${meta.bg}`}
                        style={{ width: `${p}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Answer Review List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white">
              🔎 Хариултын задаргаа
            </h3>
            <div className="flex rounded-xl bg-white/10 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setFilter("wrong")}
                className={`rounded-lg px-3 py-1 transition ${
                  filter === "wrong"
                    ? "bg-rose-500 text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Алдсан ({stats.wrongList.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`rounded-lg px-3 py-1 transition ${
                  filter === "all"
                    ? "bg-sky-500 text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Бүгд ({stats.total})
              </button>
            </div>
          </div>

          {displayedQuestions.map((q) => {
            const qNum = questions.findIndex((x) => x.id === q.id) + 1;
            const userAns = answers[q.id];
            const isCorrect = userAns === q.correctIndex;
            const meta = JLPT_CATEGORY_META[q.category];

            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-4 space-y-2.5 ${
                  isCorrect
                    ? "border-emerald-400/25 bg-emerald-950/20"
                    : "border-rose-400/30 bg-rose-950/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-300">
                    Q{qNum} • {meta.icon} {meta.ja}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isCorrect
                        ? "bg-emerald-500/30 text-emerald-200"
                        : "bg-rose-500/30 text-rose-200"
                    }`}
                  >
                    {isCorrect ? "✓ Зөв" : "✕ Буруу"}
                  </span>
                </div>

                {q.category === "choukai" && (
                  <JlptAudioPlayer
                    audioUrl={q.audioUrl}
                    scriptJa={q.scriptJa}
                    titleJa={q.titleJa}
                    allowTranscript={true}
                  />
                )}

                <div className="text-base font-medium text-white font-jp">
                  {stripHtml(q.stemHtml)}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm">
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-2 text-emerald-100 font-jp">
                    <span className="text-[11px] uppercase text-emerald-300 block">
                      Зөв хариу
                    </span>
                    {q.correctIndex + 1}. {q.choices[q.correctIndex]}
                  </div>
                  {!isCorrect && (
                    <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-3 py-2 text-rose-100 font-jp">
                      <span className="text-[11px] uppercase text-rose-300 block">
                        Таны хариу
                      </span>
                      {userAns !== undefined
                        ? `${userAns + 1}. ${q.choices[userAns]}`
                        : "Хариулаагүй"}
                    </div>
                  )}
                </div>

                {q.explanation && (
                  <div className="rounded-xl bg-white/5 px-3 py-2 text-xs leading-relaxed text-slate-300">
                    💡 {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
