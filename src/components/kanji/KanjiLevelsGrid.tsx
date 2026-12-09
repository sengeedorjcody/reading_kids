"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { KanjiLevel } from "@/constants/kanjiLevels";

export const KANJI_STORAGE_KEY = "reading_kids_completed_kanji_levels";

export default function KanjiLevelsGrid({
  levels,
  serverCompletedLevels = [],
}: {
  levels: KanjiLevel[];
  serverCompletedLevels: number[];
}) {
  const [completedSet, setCompletedSet] = useState<Set<number>>(
    () => new Set(serverCompletedLevels)
  );

  useEffect(() => {
    try {
      const local: number[] = JSON.parse(localStorage.getItem(KANJI_STORAGE_KEY) || "[]");
      if (Array.isArray(local) && local.length > 0) {
        setCompletedSet((prev) => {
          const next = new Set(prev);
          local.forEach((n) => next.add(n));
          return next;
        });
      }
    } catch {}
  }, []);

  const totalLevels = levels.length;
  const completedCount = levels.filter((l) => completedSet.has(l.level)).length;
  const totalKanji = levels.reduce((acc, l) => acc + l.items.length, 0);
  const masteredKanji = levels
    .filter((l) => completedSet.has(l.level))
    .reduce((acc, l) => acc + l.items.length, 0);
  const pct = totalLevels > 0 ? Math.round((completedCount / totalLevels) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Progress Summary Card */}
      <div
        className="rounded-3xl bg-white/10 border border-white/15 p-5 shadow-xl"
        style={{ backdropFilter: "blur(10px)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-white font-black text-lg">
              🌟 {completedCount} / {totalLevels} Levels Completed
            </p>
            <p className="text-white/60 text-xs font-bold">
              {masteredKanji} / {totalKanji} ханз эзэмшсэн · 8 kanji per level
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300 font-black text-sm">
            {pct}%
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-400 via-pink-500 to-emerald-400 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Levels Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {levels.map((lvl) => {
          const isDone = completedSet.has(lvl.level);

          return (
            <Link
              key={lvl.level}
              href={`/kanji/${lvl.level}`}
              className={`group relative flex flex-col rounded-3xl overflow-hidden transition-all active:scale-[0.98] shadow-xl p-5 border-2 ${
                isDone
                  ? "bg-emerald-950/25 border-emerald-500/45 hover:border-emerald-400/80"
                  : "bg-white/10 border-white/10 hover:border-orange-400/60 hover:bg-white/15"
              }`}
              style={{ backdropFilter: "blur(10px)" }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black text-white shadow-md bg-gradient-to-br ${
                      isDone ? "from-emerald-500 to-teal-600" : lvl.gradient
                    }`}
                  >
                    {lvl.icon}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-black uppercase tracking-wider text-orange-300">
                        Level {lvl.level}
                      </span>
                    </div>
                    <h2 className="font-black text-lg text-white leading-tight group-hover:text-orange-200 transition-colors">
                      {lvl.titleMongolian}
                    </h2>
                    <p className="text-xs text-white/50 font-bold">
                      {lvl.title} · {lvl.titleJapanese}
                    </p>
                  </div>
                </div>

                {isDone ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/25 text-emerald-300 border border-emerald-400/50 shrink-0">
                    ✓ Done
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/10 text-white/70 border border-white/10 shrink-0">
                    {lvl.items.length} 漢字
                  </span>
                )}
              </div>

              {/* 8 Kanji preview chips */}
              <div className="grid grid-cols-4 gap-2 mb-5 flex-1">
                {lvl.items.map((item) => (
                  <div
                    key={item.kanji}
                    className={`flex flex-col items-center justify-center py-2 rounded-2xl border transition-colors ${
                      isDone
                        ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-100"
                        : "bg-white/5 border-white/10 text-white group-hover:bg-white/10"
                    }`}
                  >
                    <span
                      className="text-2xl font-black leading-none"
                      style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
                    >
                      {item.kanji}
                    </span>
                    <span className="text-[10px] text-white/50 mt-1 truncate max-w-full px-1">
                      {item.kunyomi.split("/")[0].replace("・", "")}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action bar */}
              <div
                className={`w-full py-3 rounded-2xl border text-sm font-black flex items-center justify-center gap-2 transition-all shadow-md ${
                  isDone
                    ? "bg-gradient-to-r from-emerald-500/30 to-teal-500/30 border-emerald-400/40 text-emerald-200 group-hover:from-emerald-500 group-hover:to-teal-600 group-hover:text-white"
                    : "bg-gradient-to-r from-orange-500/30 to-rose-500/30 border-orange-400/40 text-orange-100 group-hover:from-orange-500 group-hover:to-rose-500 group-hover:text-white"
                }`}
              >
                <span>{isDone ? "Дахин давтах · Review" : "Эхлэх · Start Level"}</span>
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
