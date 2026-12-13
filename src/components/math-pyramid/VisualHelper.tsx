"use client";

import type { HintStep } from "@/lib/mathPyramid";
import { toJapaneseNumber } from "@/lib/mathPyramid";

interface VisualHelperProps {
  activeHint: HintStep | null;
  showVisualBlocks: boolean;
  onToggleVisualBlocks: () => void;
  hasSelectedCell: boolean;
  hasAnySolvable: boolean;
  onJumpToSolvable: () => void;
  onSpeak: (text: string) => void;
}

/**
 * Renders counting blocks in Japanese 1st-grade 5-group (算数ブロック) style.
 */
function CountingBlocks({
  count,
  color,
  crossedCount = 0,
}: {
  count: number;
  color: string;
  crossedCount?: number;
}) {
  if (count === 0) {
    return (
      <div className="w-7 h-7 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center text-xs font-black text-slate-400">
        0
      </div>
    );
  }

  // Cap visual blocks at 30 so large challenge numbers stay tidy
  const capped = Math.min(count, 30);
  const keepCount = Math.max(0, capped - crossedCount);

  // Split into groups of 5 for easy subitizing (like Japanese 10-frames)
  const groups: number[][] = [];
  for (let i = 0; i < capped; i += 5) {
    const group: number[] = [];
    for (let j = i; j < Math.min(i + 5, capped); j++) {
      group.push(j);
    }
    groups.push(group);
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {groups.map((group, gi) => (
        <div
          key={gi}
          className="flex items-center gap-1 px-1.5 py-1 rounded-xl bg-slate-100/90 border border-slate-200"
        >
          {group.map((idx) => {
            const isCrossed = crossedCount > 0 && idx >= keepCount;
            return (
              <div
                key={idx}
                className="relative w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center text-[10px] font-black transition-all"
                style={{
                  backgroundColor: isCrossed ? "#e2e8f0" : color,
                  color: isCrossed ? "#94a3b8" : "#ffffff",
                  boxShadow: isCrossed ? "none" : `0 2px 0 rgba(0,0,0,0.15)`,
                }}
              >
                {isCrossed ? "✕" : idx + 1}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function VisualHelper({
  activeHint,
  showVisualBlocks,
  onToggleVisualBlocks,
  hasSelectedCell,
  hasAnySolvable,
  onJumpToSolvable,
  onSpeak,
}: VisualHelperProps) {
  if (!hasSelectedCell) {
    return (
      <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 px-4 py-3 text-center">
        <p className="text-sm font-black text-amber-800">
          👆 Хоосон нүд дээр дарж бодоорой!
        </p>
        <p className="text-xs font-bold text-amber-600/80 mt-0.5">
          あいている マスを タップしてね
        </p>
      </div>
    );
  }

  if (!activeHint) {
    return (
      <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 text-center">
        <p className="text-sm font-black text-amber-900">
          🤔 Энэ нүдний хажуугийн тоо хараахан гараагүй байна!
        </p>
        <p className="text-xs font-bold text-amber-700/80 mt-0.5 mb-2.5">
          Эхлээд 2 тоо нь мэдэгдэж байгаа нүднээс эхлэн бодоорой
        </p>
        {hasAnySolvable && (
          <button
            type="button"
            onClick={onJumpToSolvable}
            className="px-4 py-2 rounded-xl bg-amber-500 text-white font-black text-xs shadow-sm active:scale-95 transition-transform"
          >
            👉 Бодож болох нүдийг заах
          </button>
        )}
      </div>
    );
  }

  const isAdd = activeHint.operation === "+";
  const opWord = isAdd ? "たす" : "ひく";
  const speakText = `${toJapaneseNumber(activeHint.a)} ${opWord} ${toJapaneseNumber(activeHint.b)} は なに？`;

  return (
    <div
      className="rounded-2xl px-4 py-3 border-2 transition-all"
      style={{
        backgroundColor: isAdd ? "#f0fdf4" : "#fff7ed",
        borderColor: isAdd ? "#86efac" : "#fdba74",
      }}
    >
      {/* Top row: guidance + speak button */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-base">{isAdd ? "➕" : "➖"}</span>
          <div className="text-left">
            <span
              className="block text-xs sm:text-sm font-black leading-tight"
              style={{ color: isAdd ? "#15803d" : "#c2410c" }}
            >
              {isAdd
                ? "Доод 2 тоог нэмээрэй!"
                : "Дээд тооноос хажуугийн тоог хасаарай!"}
            </span>
            <span className="block text-[10px] font-bold text-slate-500">
              {isAdd ? "したの 2つを たそう！" : "うえから となりを ひこう！"}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSpeak(speakText)}
          className="px-2.5 py-1 rounded-xl bg-white/90 border border-slate-200 text-xs font-black text-slate-700 active:scale-95 transition-transform flex items-center gap-1 shrink-0"
        >
          <span>🔊</span>
          <span>Сонсох</span>
        </button>
      </div>

      {/* Big equation */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 my-1">
        <span className="text-3xl sm:text-4xl font-black text-amber-700">
          {activeHint.a}
        </span>
        <span
          className="text-2xl sm:text-3xl font-black"
          style={{ color: isAdd ? "#16a34a" : "#ea580c" }}
        >
          {activeHint.operation}
        </span>
        <span className="text-3xl sm:text-4xl font-black text-amber-700">
          {activeHint.b}
        </span>
        <span className="text-2xl sm:text-3xl font-black text-slate-400">=</span>
        <span className="px-3 py-0.5 rounded-xl bg-blue-100 border-2 border-blue-400 text-3xl sm:text-4xl font-black text-blue-600">
          ?
        </span>
      </div>

      {/* Alternative phrasing for subtraction */}
      {!isAdd && (
        <p className="text-center text-[11px] font-bold text-orange-700/80 mb-2">
          ({activeHint.b} дээр хэд нэмбэл {activeHint.a} болох вэ?)
        </p>
      )}

      {/* Visual counting blocks */}
      {showVisualBlocks && activeHint.a <= 30 && activeHint.b <= 30 && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-200/70">
          {isAdd ? (
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                <CountingBlocks count={activeHint.a} color="#3b82f6" />
                <span className="text-lg font-black text-emerald-600">+</span>
                <CountingBlocks count={activeHint.b} color="#f59e0b" />
              </div>
              <span className="text-[11px] font-bold text-slate-500">
                Бүх блокуудыг хамтад нь тоолоорой!
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <CountingBlocks
                count={activeHint.a}
                color="#3b82f6"
                crossedCount={activeHint.b}
              />
              <span className="text-[11px] font-bold text-slate-500">
                Үлдсэн цэнхэр блокуудыг тоолоод үзээрэй!
              </span>
            </div>
          )}
        </div>
      )}

      {/* Toggle blocks visibility */}
      <div className="mt-2 text-center">
        <button
          type="button"
          onClick={onToggleVisualBlocks}
          className="text-[11px] font-bold text-slate-400 hover:text-slate-600"
        >
          {showVisualBlocks ? "Блок нуух" : "Блок харах"}
        </button>
      </div>
    </div>
  );
}
