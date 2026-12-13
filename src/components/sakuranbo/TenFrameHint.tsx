"use client";

import { motion } from "framer-motion";
import type {
  SakuranboProblem,
  SakuranboStep,
  SakuranboStrings,
} from "@/lib/sakuranbo";

interface TenFrameHintProps {
  problem: SakuranboProblem;
  step: SakuranboStep;
  helperOn: boolean;
  t: SakuranboStrings;
}

export default function TenFrameHint({
  problem,
  step,
  helperOn,
  t,
}: TenFrameHintProps) {
  if (problem.mode === "addition") {
    // In mental math mode (!helperOn), show the split-and-move state directly so it acts as a visual hint
    const showMoved = helperOn
      ? step === "finalAnswer" || step === "complete"
      : true;

    const frame1Cells = Array.from({ length: 10 }, (_, idx) => {
      if (idx < problem.a) return "a";
      if (showMoved) return "moved";
      return "empty-target";
    });

    const frame2Count = showMoved ? problem.remainder : problem.b;
    const frame2Cells = Array.from({ length: 10 }, (_, idx) => {
      if (idx < frame2Count) {
        if (!showMoved && idx >= problem.remainder) {
          return "to-move";
        }
        return "b";
      }
      return "empty";
    });

    return (
      <motion.div
        initial={{ opacity: 0, height: 0, y: -8 }}
        animate={{ opacity: 1, height: "auto", y: 0 }}
        exit={{ opacity: 0, height: 0, y: -8 }}
        transition={{ duration: 0.25 }}
        className="overflow-hidden"
      >
        <div className="rounded-2xl bg-amber-50/90 border-2 border-amber-200/80 p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-xs sm:text-sm font-bold text-amber-800 flex items-center gap-1.5">
              <span>💡</span>
              <span>{t.tenFrameTitleAdd}</span>
            </span>
            <span className="text-xs font-semibold text-amber-700">
              {showMoved
                ? `10 + ${problem.remainder}`
                : `${problem.a} + ${problem.b}`}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            {/* Frame 1 */}
            <div className="flex flex-col items-center gap-1">
              <div
                className={`grid grid-cols-5 gap-1.5 p-2 rounded-xl border-2 transition-colors ${
                  showMoved
                    ? "bg-emerald-50 border-emerald-300"
                    : "bg-white border-rose-200"
                }`}
              >
                {frame1Cells.map((cell, i) => (
                  <div
                    key={i}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center border ${
                      cell === "empty-target"
                        ? "border-dashed border-sky-400 bg-sky-50/60"
                        : "border-slate-200/80 bg-slate-50/50"
                    }`}
                  >
                    {cell === "a" && (
                      <motion.div
                        layout
                        className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-rose-400 shadow-sm"
                      />
                    )}
                    {cell === "moved" && (
                      <motion.div
                        initial={{ scale: 0.3, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 22,
                          delay: (i - problem.a) * 0.06,
                        }}
                        className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-sky-400 ring-2 ring-sky-200 shadow-sm"
                      />
                    )}
                  </div>
                ))}
              </div>
              <span className="text-xs font-bold text-slate-600">
                {showMoved ? "10" : problem.a}
              </span>
            </div>

            <span className="text-lg font-black text-amber-500">
              {showMoved ? "+" : "←"}
            </span>

            {/* Frame 2 */}
            <div className="flex flex-col items-center gap-1">
              <div className="grid grid-cols-5 gap-1.5 p-2 rounded-xl bg-white border-2 border-sky-200">
                {frame2Cells.map((cell, i) => (
                  <div
                    key={i}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center border border-slate-200/80 bg-slate-50/50"
                  >
                    {cell === "b" && (
                      <motion.div
                        layout
                        className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-sky-400 shadow-sm"
                      />
                    )}
                    {cell === "to-move" && (
                      <motion.div
                        animate={{ scale: [1, 1.12, 1] }}
                        transition={{ repeat: Infinity, duration: 1.4 }}
                        className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-sky-400 ring-2 ring-amber-400 shadow-sm"
                      />
                    )}
                  </div>
                ))}
              </div>
              <span className="text-xs font-bold text-slate-600">
                {showMoved ? problem.remainder : problem.b}
              </span>
            </div>
          </div>

          <p className="mt-2.5 text-center text-xs sm:text-sm font-semibold text-amber-800">
            {t.tenFrameAddMove(problem.neededToMake10, problem.remainder)}
          </p>
        </div>
      </motion.div>
    );
  }

  // Subtraction (Genkaho: split A into 10 + ones, subtract B from 10, add ones)
  const showTaken =
    !helperOn ||
    step === "intermediate" ||
    step === "finalAnswer" ||
    step === "complete";

  const frame1Cells = Array.from({ length: 10 }, (_, idx) => {
    // Keep the first (10 - b) dots, cross out the last b dots
    if (showTaken && idx >= problem.tenMinusB) return "taken";
    return "ten";
  });

  const frame2Cells = Array.from({ length: 10 }, (_, idx) =>
    idx < problem.ones ? "ones" : "empty"
  );

  return (
    <motion.div
      initial={{ opacity: 0, height: 0, y: -8 }}
      animate={{ opacity: 1, height: "auto", y: 0 }}
      exit={{ opacity: 0, height: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="overflow-hidden"
    >
      <div className="rounded-2xl bg-amber-50/90 border-2 border-amber-200/80 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs sm:text-sm font-bold text-amber-800 flex items-center gap-1.5">
            <span>💡</span>
            <span>{t.tenFrameTitleSub}</span>
          </span>
          <span className="text-xs font-semibold text-amber-700">
            {showTaken
              ? `(10 − ${problem.b}) + ${problem.ones}`
              : `10 + ${problem.ones}`}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          {/* Frame 1: 10 with B taken away */}
          <div className="flex flex-col items-center gap-1">
            <div className="grid grid-cols-5 gap-1.5 p-2 rounded-xl bg-white border-2 border-rose-200">
              {frame1Cells.map((cell, i) => (
                <div
                  key={i}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center border border-slate-200/80 bg-slate-50/50 relative"
                >
                  <motion.div
                    animate={{
                      opacity: cell === "taken" ? 0.28 : 1,
                      scale: cell === "taken" ? 0.82 : 1,
                    }}
                    transition={{ duration: 0.25 }}
                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-rose-400 shadow-sm"
                  />
                  {cell === "taken" && (
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: (i - problem.tenMinusB) * 0.04 }}
                      className="absolute inset-0 flex items-center justify-center text-rose-600 font-black text-base leading-none pointer-events-none"
                    >
                      ×
                    </motion.span>
                  )}
                </div>
              ))}
            </div>
            <span className="text-xs font-bold text-slate-600">
              {showTaken ? `10 − ${problem.b} = ${problem.tenMinusB}` : "10"}
            </span>
          </div>

          <span className="text-lg font-black text-amber-500">+</span>

          {/* Frame 2: ones */}
          <div className="flex flex-col items-center gap-1">
            <div className="grid grid-cols-5 gap-1.5 p-2 rounded-xl bg-white border-2 border-teal-200">
              {frame2Cells.map((cell, i) => (
                <div
                  key={i}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center border border-slate-200/80 bg-slate-50/50"
                >
                  {cell === "ones" && (
                    <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-teal-400 shadow-sm" />
                  )}
                </div>
              ))}
            </div>
            <span className="text-xs font-bold text-slate-600">
              {problem.ones}
            </span>
          </div>
        </div>

        <p className="mt-2.5 text-center text-xs sm:text-sm font-semibold text-amber-800">
          {t.tenFrameSubTake(problem.b, problem.tenMinusB, problem.ones)}
        </p>
      </div>
    </motion.div>
  );
}
