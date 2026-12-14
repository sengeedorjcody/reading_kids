"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSpeech } from "@/hooks/useSpeech";
import PyramidBoard from "@/components/math-pyramid/PyramidBoard";
import VisualHelper from "@/components/math-pyramid/VisualHelper";
import {
  PYRAMID_LEVELS,
  WORKSHEET_PRESETS,
  cloneGrid,
  createEmptyGrid,
  findAllSolvableHints,
  findHintForCell,
  generatePyramid,
  solveCustomPyramid,
  toJapaneseNumber,
  type CellCoord,
  type PyramidGrid,
  type PyramidLevel,
  type SolvedPyramid,
  type WorksheetPreset,
} from "@/lib/mathPyramid";

type Mode = "practice" | "homework";
type HomeworkPhase = "setup" | "solving";

function isGridComplete(grid: PyramidGrid): boolean {
  return grid.every((row) => row.every((v) => v !== null));
}

export default function MathPyramidPage() {
  const { speak } = useSpeech();

  const [mode, setMode] = useState<Mode>("practice");
  const [level, setLevel] = useState<PyramidLevel>(1);

  // Puzzle state (used in practice mode and homework solving phase)
  const [clues, setClues] = useState<PyramidGrid>(() => createEmptyGrid(3));
  const [grid, setGrid] = useState<PyramidGrid>(() => createEmptyGrid(3));
  const [solution, setSolution] = useState<SolvedPyramid>([]);

  // Homework setup state
  const [homeworkPhase, setHomeworkPhase] = useState<HomeworkPhase>("setup");
  const [homeworkRows, setHomeworkRows] = useState<3 | 4>(3);
  const [setupError, setSetupError] = useState<string | null>(null);

  // Interaction state
  const [selected, setSelected] = useState<CellCoord | null>(null);
  const [inputBuffer, setInputBuffer] = useState<string>("");
  const [wrongCell, setWrongCell] = useState<CellCoord | null>(null);
  const [justSolvedCell, setJustSolvedCell] = useState<CellCoord | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Helper toggles
  const [showHintPanel, setShowHintPanel] = useState<boolean>(true);
  const [showVisualBlocks, setShowVisualBlocks] = useState<boolean>(true);
  const [showRules, setShowRules] = useState<boolean>(false);

  // Score
  const [clearedCount, setClearedCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [completed, setCompleted] = useState<boolean>(false);

  const cfg = PYRAMID_LEVELS[level];

  const startPracticePuzzle = useCallback((lvl: PyramidLevel) => {
    const puzzle = generatePyramid(lvl);
    const initialGrid = cloneGrid(puzzle.clues);
    setClues(puzzle.clues);
    setGrid(initialGrid);
    setSolution(puzzle.solution);
    setInputBuffer("");
    setWrongCell(null);
    setJustSolvedCell(null);
    setFeedbackMsg(null);
    setCompleted(false);

    const hints = findAllSolvableHints(initialGrid);
    setSelected(hints[0]?.target ?? null);
  }, []);

  // Initialize first practice puzzle on mount (avoids SSR hydration mismatch from Math.random)
  useEffect(() => {
    startPracticePuzzle(1);
  }, [startPracticePuzzle]);

  const switchMode = (nextMode: Mode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setInputBuffer("");
    setWrongCell(null);
    setJustSolvedCell(null);
    setFeedbackMsg(null);
    setSetupError(null);
    setCompleted(false);

    if (nextMode === "practice") {
      startPracticePuzzle(level);
    } else {
      setHomeworkPhase("setup");
      const empty = createEmptyGrid(homeworkRows);
      setGrid(empty);
      setClues(createEmptyGrid(homeworkRows));
      setSolution([]);
      setSelected({ r: 0, c: 0 });
    }
  };

  const switchLevel = (lvl: PyramidLevel) => {
    setLevel(lvl);
    startPracticePuzzle(lvl);
  };

  const isSetupMode = mode === "homework" && homeworkPhase === "setup";

  // Compute solvable hints for the current solving grid
  const solvableHints = useMemo(() => {
    if (isSetupMode || completed) return [];
    return findAllSolvableHints(grid);
  }, [grid, isSetupMode, completed]);

  const activeHint = useMemo(() => {
    if (isSetupMode || completed || !selected || !showHintPanel) return null;
    return findHintForCell(grid, selected);
  }, [grid, selected, isSetupMode, completed, showHintPanel]);

  const suggestedTarget = useMemo(() => {
    if (isSetupMode || completed) return null;
    if (!selected) return solvableHints[0]?.target ?? null;
    const canSolveSelected = Boolean(findHintForCell(grid, selected));
    if (!canSolveSelected) return solvableHints[0]?.target ?? null;
    return null;
  }, [grid, selected, solvableHints, isSetupMode, completed]);

  const handleSelectCell = useCallback(
    (coord: CellCoord) => {
      if (isSetupMode) {
        // Commit existing buffer to previously selected cell before switching
        if (selected && inputBuffer.length > 0) {
          const parsed = parseInt(inputBuffer, 10);
          if (!Number.isNaN(parsed)) {
            setGrid((prev) => {
              const next = cloneGrid(prev);
              next[selected.r][selected.c] = parsed;
              return next;
            });
          }
        }
        setSelected(coord);
        setInputBuffer("");
        setSetupError(null);
        return;
      }

      if (completed) return;
      setSelected(coord);
      setInputBuffer("");
      setWrongCell(null);
      setFeedbackMsg(null);
    },
    [isSetupMode, selected, inputBuffer, completed]
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (!selected) return;
      if (!isSetupMode && completed) return;

      setWrongCell(null);
      setFeedbackMsg(null);
      setSetupError(null);

      setInputBuffer((prev) => {
        if (prev === "0") return digit;
        if (prev.length >= 2) return prev;
        return prev + digit;
      });
    },
    [selected, isSetupMode, completed]
  );

  const handleBackspace = useCallback(() => {
    if (!selected) return;
    if (inputBuffer.length > 0) {
      setInputBuffer((prev) => prev.slice(0, -1));
    } else if (isSetupMode) {
      setGrid((prev) => {
        const next = cloneGrid(prev);
        next[selected.r][selected.c] = null;
        return next;
      });
      setSetupError(null);
    }
  }, [selected, inputBuffer, isSetupMode]);

  const handleConfirm = useCallback(() => {
    if (!selected) return;

    if (isSetupMode) {
      if (inputBuffer.length > 0) {
        const val = parseInt(inputBuffer, 10);
        if (!Number.isNaN(val)) {
          setGrid((prev) => {
            const next = cloneGrid(prev);
            next[selected.r][selected.c] = val;
            return next;
          });
        }
      }
      setInputBuffer("");
      // Move selection to next cell in reading order for fast homework entry
      const rows = grid.length;
      let nextR = selected.r;
      let nextC = selected.c + 1;
      if (nextC > nextR) {
        nextR += 1;
        nextC = 0;
      }
      if (nextR < rows) {
        setSelected({ r: nextR, c: nextC });
      }
      return;
    }

    if (completed || inputBuffer.length === 0) return;

    const val = parseInt(inputBuffer, 10);
    if (Number.isNaN(val)) return;

    const expected = solution[selected.r]?.[selected.c];
    if (val === expected) {
      const nextGrid = cloneGrid(grid);
      nextGrid[selected.r][selected.c] = val;
      setGrid(nextGrid);
      setInputBuffer("");
      setJustSolvedCell(selected);
      setWrongCell(null);

      if (isGridComplete(nextGrid)) {
        setCompleted(true);
        setSelected(null);
        setClearedCount((c) => c + 1);
        setStreak((s) => s + 1);
        setFeedbackMsg("🎉 Баяр хүргэе! Пирамидаа бүрэн бодлоо!");
        speak("やったね！ピラミッド かんせい！");
      } else {
        setFeedbackMsg(`⭕ Зөв байна! ${val} шүү дээ!`);
        speak(`せいかい！ ${toJapaneseNumber(val)}`);
        const nextHints = findAllSolvableHints(nextGrid);
        setSelected(nextHints[0]?.target ?? null);
      }
    } else {
      setWrongCell(selected);
      setInputBuffer("");
      setStreak(0);
      setFeedbackMsg("Дахиад нэг бодоод үзээрэй! Доорх тусламжийг хараарай 💡");
      speak("もういちど かんがえてみよう");
    }
  }, [selected, isSetupMode, inputBuffer, grid, completed, solution, speak]);

  // Physical keyboard support for desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Enter") {
        e.preventDefault();
        handleConfirm();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDigit, handleBackspace, handleConfirm]);

  // Homework setup actions
  const changeHomeworkRows = (rows: 3 | 4) => {
    setHomeworkRows(rows);
    setGrid(createEmptyGrid(rows));
    setClues(createEmptyGrid(rows));
    setSelected({ r: 0, c: 0 });
    setInputBuffer("");
    setSetupError(null);
  };

  const loadPreset = (preset: WorksheetPreset) => {
    setHomeworkRows(preset.rows);
    setGrid(cloneGrid(preset.clues));
    setInputBuffer("");
    setSetupError(null);
    setSelected({ r: 0, c: 0 });
  };

  const startHomeworkSolving = () => {
    // Commit any pending typed digits first
    const workingGrid = cloneGrid(grid);
    if (selected && inputBuffer.length > 0) {
      const val = parseInt(inputBuffer, 10);
      if (!Number.isNaN(val)) {
        workingGrid[selected.r][selected.c] = val;
      }
    }

    const res = solveCustomPyramid(workingGrid);
    if (!res.ok) {
      setGrid(workingGrid);
      setInputBuffer("");
      setSetupError(res.error);
      return;
    }

    setClues(cloneGrid(workingGrid));
    setGrid(cloneGrid(workingGrid));
    setSolution(res.solution);
    setHomeworkPhase("solving");
    setInputBuffer("");
    setSetupError(null);
    setCompleted(isGridComplete(workingGrid));

    const hints = findAllSolvableHints(workingGrid);
    if (hints.length > 0) {
      setSelected(hints[0].target);
    } else {
      // Pick first empty cell if simultaneous puzzle
      let firstEmpty: CellCoord | null = null;
      for (let r = 0; r < workingGrid.length && !firstEmpty; r++) {
        for (let c = 0; c <= r && !firstEmpty; c++) {
          if (workingGrid[r][c] === null) firstEmpty = { r, c };
        }
      }
      setSelected(firstEmpty);
    }
  };

  const revealOneStep = () => {
    if (completed || isSetupMode) return;
    const target =
      (selected && grid[selected.r]?.[selected.c] === null && findHintForCell(grid, selected)?.target) ||
      solvableHints[0]?.target ||
      selected;
    if (!target) return;

    const val = solution[target.r]?.[target.c];
    if (val === undefined) return;

    const nextGrid = cloneGrid(grid);
    nextGrid[target.r][target.c] = val;
    setGrid(nextGrid);
    setInputBuffer("");
    setJustSolvedCell(target);
    setFeedbackMsg(`💡 Хариу нь ${val} юм байна!`);
    speak(`こたえは ${toJapaneseNumber(val)} だよ`);

    if (isGridComplete(nextGrid)) {
      setCompleted(true);
      setSelected(null);
    } else {
      const nextHints = findAllSolvableHints(nextGrid);
      setSelected(nextHints[0]?.target ?? null);
    }
  };

  const revealAllAnswers = () => {
    if (isSetupMode || solution.length === 0) return;
    setGrid(solution.map((row) => [...row]));
    setCompleted(true);
    setSelected(null);
    setInputBuffer("");
    setFeedbackMsg("✨ Бүх хариуг харууллаа!");
  };

  const accentColor = mode === "practice" ? cfg.color : "#f59e0b";

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 pt-3 pb-24">
      {/* Compact Top Bar: Title + Mode Switcher + Score */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <h1 className="text-lg sm:text-xl font-black text-white leading-tight">
            🔺 Тоон Пирамид
          </h1>
          <button
            type="button"
            onClick={() => setShowRules((r) => !r)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-black border transition-all ${
              showRules
                ? "bg-white/25 border-white/40 text-white"
                : "bg-white/10 border-white/15 text-white/80 hover:bg-white/15"
            }`}
          >
            📖 Дүрэм
          </button>
          <Link
            href="/math"
            className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-bold text-white/60 hover:text-white/90 transition-colors"
          >
            🧮 Math
          </Link>
        </div>

        {/* Mode Switcher + Score */}
        <div className="flex items-center gap-2">
          <div className="flex bg-white/10 p-1 rounded-2xl border border-white/15">
            <button
              type="button"
              onClick={() => switchMode("practice")}
              className={`px-3 py-1.5 rounded-xl font-black text-xs transition-all ${
                mode === "practice"
                  ? "bg-teal-500 text-white shadow"
                  : "text-white/75 hover:text-white"
              }`}
            >
              🎯 Дасгал
            </button>
            <button
              type="button"
              onClick={() => switchMode("homework")}
              className={`px-3 py-1.5 rounded-xl font-black text-xs transition-all ${
                mode === "homework"
                  ? "bg-amber-500 text-white shadow"
                  : "text-white/75 hover:text-white"
              }`}
            >
              📝 Даалгавар
            </button>
          </div>

          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl shrink-0"
            style={{
              backgroundColor: `${accentColor}22`,
              border: `2px solid ${accentColor}55`,
            }}
          >
            <span className="text-sm font-black" style={{ color: accentColor }}>
              ⭐ {clearedCount}
            </span>
            {streak >= 2 && (
              <span className="text-[11px] font-black text-orange-300">
                🔥{streak}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Mongolian Rule Explanation */}
      {showRules && (
        <div className="mb-2.5 rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs text-white/90 grid sm:grid-cols-2 gap-1.5">
          <p className="font-bold">
            ➕ <span className="text-emerald-300">Нэмэх:</span> Доод 2 тоо мэдэгдэж байвал <strong>нэмж</strong> дээд тоог олно (2 + 3 = 5).
          </p>
          <p className="font-bold">
            ➖ <span className="text-amber-300">Хасах:</span> Дээд ба доод нэг тоо мэдэгдэж байвал <strong>хасаж</strong> нөгөөг нь олно (13 − 5 = 8).
          </p>
        </div>
      )}

      {/* Compact Sub-bar: Levels (Practice) or Setup Controls (Homework) */}
      {mode === "practice" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-2.5">
          {([1, 2, 3, 4] as PyramidLevel[]).map((lvl) => {
            const c = PYRAMID_LEVELS[lvl];
            const active = level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => switchLevel(lvl)}
                className="py-1.5 px-2 rounded-xl font-black text-xs transition-all active:scale-95 flex items-center justify-center gap-1.5"
                style={
                  active
                    ? {
                        backgroundColor: c.color,
                        color: "#ffffff",
                        boxShadow: `0 3px 10px ${c.color}55`,
                      }
                    : {
                        backgroundColor: "rgba(255,255,255,0.92)",
                        color: "#475569",
                      }
                }
              >
                <span className="text-sm">{c.icon}</span>
                <span className="truncate">{c.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {isSetupMode && (
        <div className="rounded-2xl bg-white/10 border border-white/15 px-3 py-2 mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black text-white/85">📏 Давхар:</span>
            {([3, 4] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => changeHomeworkRows(r)}
                className={`px-2.5 py-1 rounded-lg font-black text-xs transition-all active:scale-95 ${
                  homeworkRows === r
                    ? "bg-amber-500 text-white shadow"
                    : "bg-white/15 text-white/80"
                }`}
              >
                {r} давхар
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setGrid(createEmptyGrid(homeworkRows));
                setInputBuffer("");
                setSetupError(null);
                setSelected({ r: 0, c: 0 });
              }}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 font-black text-xs active:scale-95"
            >
              Арилгах
            </button>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-[11px] font-bold text-white/65">Жишээ:</span>
            {WORKSHEET_PRESETS.map((preset, idx) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => loadPreset(preset)}
                className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold active:scale-95 transition-all"
              >
                #{idx + 1} ({preset.rows}д)
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Side-by-Side Area: Pyramid + Helper on Left, Numpad + Actions on Right */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_230px] md:grid-cols-[1fr_260px] gap-3 items-start">
        {/* LEFT COLUMN: Pyramid Card + Visual Helper */}
        <div
          className="rounded-3xl bg-white px-3.5 py-3.5 shadow-xl"
          style={{ border: `3px solid ${accentColor}44` }}
        >
          {/* Card top bar */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-black text-slate-500">
              {isSetupMode
                ? "✏️ Даалгаврын тоонуудыг оруулаарай"
                : completed
                  ? "🎉 Бүрэн бодлоо!"
                  : "🔺 Доод 2 тооны нийлбэр ＝ Дээд тоо"}
            </span>

            {!isSetupMode && !completed && (
              <button
                type="button"
                onClick={() => setShowHintPanel((h) => !h)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-black transition-all active:scale-95 shrink-0 ${
                  showHintPanel
                    ? "bg-amber-100 text-amber-800 border border-amber-300"
                    : "bg-slate-100 text-slate-500 border border-slate-200"
                }`}
              >
                💡 Тусламж {showHintPanel ? "ON" : "OFF"}
              </button>
            )}
          </div>

          {/* Pyramid Bricks */}
          <PyramidBoard
            grid={grid}
            clues={clues}
            selected={selected}
            inputBuffer={inputBuffer}
            activeHint={activeHint}
            suggestedTarget={suggestedTarget}
            wrongCell={wrongCell}
            justSolvedCell={justSolvedCell}
            isSetupMode={isSetupMode}
            onSelectCell={handleSelectCell}
          />

          {/* Feedback / Error banner */}
          {setupError && (
            <div className="mt-2 rounded-xl bg-rose-50 border-2 border-rose-200 px-3 py-1.5 text-center text-xs font-black text-rose-600">
              ⚠️ {setupError}
            </div>
          )}

          {feedbackMsg && !isSetupMode && (
            <div
              className={`mt-2 rounded-xl px-3 py-1.5 text-center text-xs font-black ${
                wrongCell
                  ? "bg-rose-50 border-2 border-rose-200 text-rose-600"
                  : "bg-emerald-50 border-2 border-emerald-200 text-emerald-700"
              }`}
            >
              {feedbackMsg}
            </div>
          )}

          {/* Visual Helper Panel (solving mode) */}
          {!isSetupMode && !completed && showHintPanel && (
            <div className="mt-2.5">
              <VisualHelper
                activeHint={activeHint}
                showVisualBlocks={showVisualBlocks}
                onToggleVisualBlocks={() => setShowVisualBlocks((v) => !v)}
                hasSelectedCell={selected !== null}
                hasAnySolvable={solvableHints.length > 0}
                onJumpToSolvable={() => {
                  if (solvableHints[0]) {
                    setSelected(solvableHints[0].target);
                    setInputBuffer("");
                    setWrongCell(null);
                  }
                }}
                onSpeak={(text) => speak(text)}
              />
            </div>
          )}

          {/* Completion Action Button */}
          {completed && !isSetupMode && (
            <div className="mt-3">
              {mode === "practice" ? (
                <button
                  type="button"
                  onClick={() => startPracticePuzzle(level)}
                  className="w-full py-3 rounded-2xl font-black text-base text-white shadow-lg active:scale-95 transition-all"
                  style={{ backgroundColor: cfg.color }}
                >
                  Дараагийн бодлого ▶
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setHomeworkPhase("setup");
                    setGrid(createEmptyGrid(homeworkRows));
                    setClues(createEmptyGrid(homeworkRows));
                    setCompleted(false);
                    setSelected({ r: 0, c: 0 });
                    setFeedbackMsg(null);
                  }}
                  className="w-full py-3 rounded-2xl bg-amber-500 text-white font-black text-base shadow-lg active:scale-95 transition-all"
                >
                  📝 Шинэ даалгавар оруулах
                </button>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Side Numpad + Quick Actions */}
        <div className="flex flex-col gap-2.5">
          {/* 3x4 Calculator-style Numpad */}
          {!completed && (
            <div className="rounded-3xl bg-white/10 border border-white/15 p-2.5">
              <div className="grid grid-cols-3 gap-1.5 mb-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleDigit(d)}
                    className="h-12 sm:h-13 rounded-2xl bg-white text-slate-800 font-black text-2xl shadow active:scale-95 transition-transform"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleBackspace}
                  aria-label="Арилгах"
                  className="h-12 sm:h-13 rounded-2xl bg-slate-200 text-slate-700 font-black text-lg active:scale-95 transition-transform"
                >
                  ⌫
                </button>
                <button
                  type="button"
                  onClick={() => handleDigit("0")}
                  className="h-12 sm:h-13 rounded-2xl bg-white text-slate-800 font-black text-2xl shadow active:scale-95 transition-transform"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  aria-label={isSetupMode ? "Дараагийн нүд" : "Шалгах"}
                  className="h-12 sm:h-13 rounded-2xl font-black text-lg text-white shadow active:scale-95 transition-transform"
                  style={{ backgroundColor: accentColor }}
                >
                  {isSetupMode ? "✓" : "OK"}
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="w-full py-2.5 rounded-2xl font-black text-sm text-white shadow active:scale-95 transition-transform"
                style={{ backgroundColor: accentColor }}
              >
                {isSetupMode ? "✓ Дараагийн нүд рүү" : "✅ Шалгах"}
              </button>
            </div>
          )}

          {/* Setup Start Button on Right */}
          {isSetupMode && (
            <button
              type="button"
              onClick={startHomeworkSolving}
              className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm shadow-lg shadow-amber-500/30 active:scale-95 transition-all"
            >
              🚀 Эхлэх! (Хамтдаа бодъё)
            </button>
          )}

          {/* Extra Helper Actions on Right */}
          {!isSetupMode && (
            <div className="flex flex-col gap-1.5">
              {!completed && (
                <>
                  <button
                    type="button"
                    onClick={revealOneStep}
                    className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white/90 text-xs font-black active:scale-95 transition-all"
                  >
                    🔓 1 нүдний хариу харах
                  </button>
                  <button
                    type="button"
                    onClick={revealAllAnswers}
                    className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white/75 text-xs font-bold active:scale-95 transition-all"
                  >
                    👀 Бүх хариуг харах
                  </button>
                </>
              )}
              {mode === "homework" && (
                <button
                  type="button"
                  onClick={() => {
                    setHomeworkPhase("setup");
                    setGrid(cloneGrid(clues));
                    setCompleted(false);
                    setFeedbackMsg(null);
                    setSelected({ r: 0, c: 0 });
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-black active:scale-95 transition-all"
                >
                  ✏️ Тоонуудаа засах
                </button>
              )}
              {mode === "practice" && !completed && (
                <button
                  type="button"
                  onClick={() => startPracticePuzzle(level)}
                  className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white/75 text-xs font-bold active:scale-95 transition-all"
                >
                  🔀 Өөр бодлого
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
