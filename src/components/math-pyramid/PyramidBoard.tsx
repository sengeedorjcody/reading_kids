"use client";

import type { CellCoord, HintStep, PyramidGrid } from "@/lib/mathPyramid";

interface PyramidBoardProps {
  grid: PyramidGrid;
  clues: PyramidGrid;
  selected: CellCoord | null;
  inputBuffer: string;
  activeHint: HintStep | null;
  suggestedTarget: CellCoord | null;
  wrongCell: CellCoord | null;
  justSolvedCell: CellCoord | null;
  isSetupMode?: boolean;
  onSelectCell: (coord: CellCoord) => void;
}

function sameCoord(a: CellCoord | null, b: CellCoord | null): boolean {
  return Boolean(a && b && a.r === b.r && a.c === b.c);
}

export default function PyramidBoard({
  grid,
  clues,
  selected,
  inputBuffer,
  activeHint,
  suggestedTarget,
  wrongCell,
  justSolvedCell,
  isSetupMode = false,
  onSelectCell,
}: PyramidBoardProps) {
  const rows = grid.length;

  return (
    <div className="flex flex-col items-center gap-1.5 sm:gap-2 select-none py-2">
      {grid.map((row, r) => (
        <div key={r} className="flex items-center justify-center gap-1.5 sm:gap-2">
          {row.map((val, c) => {
            const coord: CellCoord = { r, c };
            const isClue = !isSetupMode && clues[r]?.[c] !== null;
            const isSelected = sameCoord(selected, coord);
            const isWrong = sameCoord(wrongCell, coord);
            const isJustSolved = sameCoord(justSolvedCell, coord);
            const isHintSource = Boolean(
              activeHint &&
                activeHint.sources.some((s) => s.r === r && s.c === c)
            );
            const isSuggested = sameCoord(suggestedTarget, coord);

            const isSolvedByUser = !isSetupMode && !isClue && val !== null;
            const isEditable = isSetupMode || (!isClue && val === null);

            // Determine display text
            let display = "";
            if (isSelected && inputBuffer.length > 0) {
              display = inputBuffer;
            } else if (val !== null) {
              display = String(val);
            } else if (isSelected) {
              display = "?";
            }

            // Styling per state
            let bg = "#ffffff";
            let border = "#cbd5e1";
            let textColor = "#1e293b";
            let shadow = "0 3px 0 #cbd5e1";

            if (isSetupMode) {
              if (isSelected) {
                bg = "#eff6ff";
                border = "#3b82f6";
                textColor = "#1d4ed8";
                shadow = "0 0 0 4px rgba(59,130,246,0.28), 0 3px 0 #3b82f6";
              } else if (val !== null) {
                bg = "#fef3c7";
                border = "#f59e0b";
                textColor = "#92400e";
                shadow = "0 3px 0 #d97706";
              } else {
                bg = "#f8fafc";
                border = "#cbd5e1";
                textColor = "#94a3b8";
                shadow = "0 3px 0 #cbd5e1";
              }
            } else if (isWrong) {
              bg = "#fee2e2";
              border = "#ef4444";
              textColor = "#dc2626";
              shadow = "0 0 0 4px rgba(239,68,68,0.28), 0 3px 0 #ef4444";
            } else if (isSelected) {
              bg = "#eff6ff";
              border = "#3b82f6";
              textColor = inputBuffer.length > 0 ? "#1d4ed8" : "#60a5fa";
              shadow = "0 0 0 4px rgba(59,130,246,0.32), 0 4px 0 #2563eb";
            } else if (isHintSource) {
              bg = "#fef3c7";
              border = "#f59e0b";
              textColor = "#b45309";
              shadow = "0 0 0 3px rgba(245,158,11,0.35), 0 3px 0 #d97706";
            } else if (isSuggested) {
              bg = "#fffbeb";
              border = "#f59e0b";
              textColor = "#d97706";
              shadow = "0 0 0 3px rgba(245,158,11,0.28), 0 3px 0 #f59e0b";
            } else if (isSolvedByUser) {
              bg = "#dcfce7";
              border = "#22c55e";
              textColor = "#15803d";
              shadow = "0 3px 0 #16a34a";
            } else if (isClue) {
              bg = "#f1f5f9";
              border = "#94a3b8";
              textColor = "#0f172a";
              shadow = "0 3px 0 #64748b";
            } else {
              bg = "#ffffff";
              border = "#cbd5e1";
              textColor = "#94a3b8";
              shadow = "0 3px 0 #cbd5e1";
            }

            const sizeClass =
              rows === 4
                ? "w-[68px] h-[54px] sm:w-[82px] sm:h-[64px] text-2xl sm:text-3xl"
                : "w-[82px] h-[62px] sm:w-[96px] sm:h-[72px] text-3xl sm:text-4xl";

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => isEditable && onSelectCell(coord)}
                disabled={!isEditable}
                aria-label={`Row ${r + 1} Column ${c + 1}${val !== null ? `, value ${val}` : ", empty"}`}
                className={`relative rounded-2xl font-black flex items-center justify-center transition-all duration-150 ${sizeClass} ${
                  isEditable ? "cursor-pointer active:scale-95" : "cursor-default"
                } ${isJustSolved ? "scale-105" : ""} ${isWrong ? "animate-bounce" : ""}`}
                style={{
                  backgroundColor: bg,
                  border: `3px solid ${border}`,
                  color: textColor,
                  boxShadow: shadow,
                }}
              >
                <span>{display}</span>

                {/* Subtle indicator on clue bricks */}
                {isClue && !isHintSource && (
                  <span className="absolute top-1 right-1.5 text-[9px] text-slate-400 leading-none">
                    ●
                  </span>
                )}

                {/* Sparkle on user-solved bricks */}
                {isSolvedByUser && !isHintSource && (
                  <span className="absolute top-0.5 right-1 text-[10px] leading-none">
                    ✓
                  </span>
                )}

                {/* Badge on hint source bricks */}
                {isHintSource && (
                  <span className="absolute -top-2 -right-1.5 px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-black leading-none shadow">
                    ашиглах
                  </span>
                )}

                {/* Badge on suggested next brick */}
                {isSuggested && !isSelected && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-black leading-none whitespace-nowrap shadow">
                    Энд!
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
