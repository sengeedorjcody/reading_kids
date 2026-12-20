"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSpeech } from "@/hooks/useSpeech";
import {
  getChapterTotalProblems,
  SANSU_CHAPTERS,
} from "@/data/sansuChapters";
import { useSansuProgress } from "./useSansuProgress";

export default function ChapterListClient() {
  const { speak } = useSpeech();
  const { solvedIds } = useSansuProgress();
  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);
  const [showRomaji, setShowRomaji] = useState(true);
  const [showMn, setShowMn] = useState(true);
  const [showEn, setShowEn] = useState(true);

  return (
    <div
      className="min-h-screen w-full px-3 sm:px-5 pt-4 pb-28 text-slate-900"
      style={{
        background:
          "linear-gradient(160deg, #ecfdf5 0%, #f0f9ff 50%, #fefce8 100%)",
      }}
    >
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold mb-1.5">
              <span>📐</span>
              <span>1年 算数（さんすう）</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              Бодлогын бүлгүүд
            </h1>
            <p className="text-sm font-medium text-slate-600 mt-0.5">
              Бүлэг тус бүрээс сонгож бодлогоо бодон, өгүүлбэрээ уншиж сонсоорой.
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            <button
              type="button"
              onClick={() => setShowRomaji((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition active:scale-95 ${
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
            <Link
              href="/"
              className="shrink-0 px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-700 font-bold text-xs shadow-sm border border-emerald-100 transition active:scale-95"
            >
              🏠 Нүүр
            </Link>
          </div>
        </div>

        {/* Chapters List */}
        <div className="space-y-3.5">
          {SANSU_CHAPTERS.map((chapter) => {
            const total = getChapterTotalProblems(chapter);
            const chapterProblemIds = chapter.worksheets.flatMap((w) =>
              w.problems.map((p) => p.id)
            );
            const solved = chapterProblemIds.filter((id) =>
              solvedSet.has(id)
            ).length;
            const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
            const isComplete = total > 0 && solved === total;

            return (
              <div
                key={chapter.id}
                className="rounded-3xl bg-white shadow-md hover:shadow-lg border-2 border-emerald-100 hover:border-emerald-300 transition-all overflow-hidden"
              >
                <div className="p-4 sm:p-5 space-y-3.5">
                  {/* Top row */}
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/sansu/${chapter.id}`}
                      className="flex items-center gap-3.5 min-w-0 flex-1 group"
                    >
                      <div
                        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${chapter.gradient} text-white flex flex-col items-center justify-center shadow-md shrink-0 group-hover:scale-105 transition-transform`}
                      >
                        <span className="text-[10px] font-bold opacity-90 leading-none">
                          {chapter.grade}
                        </span>
                        <span className="text-2xl sm:text-3xl font-black leading-tight">
                          {chapter.number}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                            {chapter.number}. {chapter.titleJa}
                          </h2>
                          {isComplete && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-black">
                              🎉 Дууссан
                            </span>
                          )}
                        </div>
                        {showRomaji && (
                          <p className="text-xs font-semibold text-violet-600">
                            {chapter.titleRomaji}
                          </p>
                        )}
                        {showMn && (
                          <p className="text-sm font-bold text-emerald-700">
                            🇲🇳 {chapter.titleMn}
                          </p>
                        )}
                        {showEn && (
                          <p className="text-xs font-semibold text-indigo-600">
                            🇬🇧 {chapter.titleEn}
                          </p>
                        )}
                        <p className="text-xs font-semibold text-slate-400 mt-0.5">
                          {chapter.pages} • {chapter.worksheets.length} хуудас •{" "}
                          {total} бодлого
                        </p>
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        speak(
                          `${chapter.number}、${chapter.titleJa}。${chapter.goalJa}`,
                          "ja-JP"
                        )
                      }
                      title="Бүлгийн нэрийг унших"
                      className="shrink-0 px-3 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-extrabold text-xs sm:text-sm transition active:scale-95"
                    >
                      🔊 よむ
                    </button>
                  </div>

                  {/* Goal box */}
                  <div className="rounded-2xl bg-amber-50/70 border border-amber-100 px-3.5 py-2 text-xs sm:text-sm space-y-0.5">
                    <div>
                      <span className="inline-block mr-2 px-2 py-0.5 rounded-full bg-amber-400 text-white text-[10px] font-black align-middle">
                        めあて
                      </span>
                      <span className="font-bold text-slate-800">
                        {chapter.goalJa}
                      </span>
                    </div>
                    {showRomaji && (
                      <p className="text-xs font-semibold text-violet-600">
                        {chapter.goalRomaji}
                      </p>
                    )}
                    {showMn && (
                      <p className="text-xs text-amber-800/90">
                        🇲🇳 {chapter.goalMn}
                      </p>
                    )}
                    {showEn && (
                      <p className="text-xs text-indigo-700">
                        🇬🇧 {chapter.goalEn}
                      </p>
                    )}
                  </div>

                  {/* Worksheet pills inside chapter */}
                  <div className="flex flex-wrap gap-1.5">
                    {chapter.worksheets.map((ws) => {
                      const wsSolved = ws.problems.filter((p) =>
                        solvedSet.has(p.id)
                      ).length;
                      return (
                        <span
                          key={ws.id}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border ${
                            wsSolved === ws.problems.length
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-50 text-slate-600 border-slate-200"
                          }`}
                        >
                          {ws.titleJa} ({wsSolved}/{ws.problems.length})
                        </span>
                      );
                    })}
                  </div>

                  {/* Progress & CTA */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="text-slate-500">Явц</span>
                        <span className="text-emerald-700">
                          {solved} / {total} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      href={`/sansu/${chapter.id}`}
                      className="shrink-0 px-4 sm:px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black text-sm shadow-md transition active:scale-95"
                    >
                      Эхлэх →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
