"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useSpeech } from "@/hooks/useSpeech";
import type {
  SakuranboLocale,
  SakuranboStep,
  SakuranboStrings,
  SubtractionProblem,
} from "@/lib/sakuranbo";

const MN_COUNT = [
  "нэг",
  "хоёр",
  "гурав",
  "дөрөв",
  "тав",
  "зургаа",
  "долоо",
  "найм",
  "ес",
];

interface SubtractionPicturesProps {
  problem: SubtractionProblem;
  step: SakuranboStep;
  locale: SakuranboLocale;
  t: SakuranboStrings;
  /** Called once the child has taken all B cherries out of the ten box */
  onTakenAll: () => void;
  answerSlot: ReactNode;
  intermediateSlot: ReactNode;
  finalSlot: ReactNode;
  /** Slot where the child types how many loose ones there are */
  onesSlot: ReactNode;
}

/**
 * Picture-first subtraction (Genkaho): A is a box of 10 plus loose ones.
 * The child taps B cherries out of the box, counts what is left, then joins
 * it with the loose ones.
 */
export default function SubtractionPictures({
  problem,
  step,
  locale,
  t,
  onTakenAll,
  answerSlot,
  intermediateSlot,
  finalSlot,
  onesSlot,
}: SubtractionPicturesProps) {
  const { speak } = useSpeech();
  const [tapped, setTapped] = useState<number[]>([]);

  const taking = step === "take";
  const afterTake =
    step === "intermediate" || step === "finalAnswer" || step === "complete";
  const joining = step === "finalAnswer" || step === "complete";

  // If pictures were switched on after the take step, show the last B as taken
  const taken =
    afterTake && tapped.length < problem.b
      ? Array.from({ length: problem.b }, (_, i) => 9 - i)
      : tapped;

  useEffect(() => {
    if (!taking || tapped.length < problem.b) return;
    const timer = setTimeout(onTakenAll, 600);
    return () => clearTimeout(timer);
  }, [taking, tapped.length, problem.b, onTakenAll]);

  const handleTake = (index: number) => {
    if (!taking || tapped.includes(index) || tapped.length >= problem.b) return;
    const count = tapped.length + 1;
    setTapped([...tapped, index]);
    if (locale === "mn") speak(MN_COUNT[count - 1]);
    else speak(String(count), locale === "ja" ? "ja-JP" : "en-US");
  };

  const sign = "text-2xl sm:text-3xl font-black text-slate-400";

  return (
    <div className="w-full flex flex-col items-center gap-3">
      {/* The problem itself */}
      <div className="flex items-center gap-3 text-4xl sm:text-5xl font-black text-slate-800">
        <span>{problem.a}</span>
        <span className="text-sky-400">−</span>
        <span>{problem.b}</span>
        <span className="text-slate-400">=</span>
        {answerSlot}
      </div>

      <div className="flex flex-wrap items-start justify-center gap-4">
        {/* Box of 10 */}
        <div className="flex flex-col items-center gap-1.5">
          <div
            className={`grid grid-cols-5 gap-1.5 p-2 rounded-2xl border-[3px] ${
              joining
                ? "bg-emerald-100 border-emerald-500"
                : "bg-emerald-50 border-emerald-300"
            }`}
          >
            {Array.from({ length: 10 }, (_, i) => {
              const gone = taken.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleTake(i)}
                  disabled={!taking || gone}
                  aria-label={`${i + 1}`}
                  className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full"
                >
                  {gone ? (
                    <motion.span
                      initial={{ scale: 1.6 }}
                      animate={{ scale: 1 }}
                      className="text-2xl opacity-40"
                    >
                      ❌
                    </motion.span>
                  ) : (
                    <motion.span
                      animate={
                        taking ? { scale: [1, 1.1, 1] } : { scale: 1 }
                      }
                      transition={
                        taking
                          ? { repeat: Infinity, duration: 1.4 }
                          : undefined
                      }
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-500 shadow-sm"
                    />
                  )}
                </button>
              );
            })}
          </div>
          <span className="text-sm font-extrabold text-emerald-700">
            {taking
              ? `${taken.length} / ${problem.b}`
              : afterTake
                ? t.picturesLeft
                : "10"}
          </span>
        </div>

        {/* Loose ones outside the box */}
        <div className="flex flex-col items-center gap-1.5">
          <div
            className={`grid grid-cols-3 gap-1.5 p-2 rounded-2xl border-[3px] border-dashed ${
              joining
                ? "bg-amber-100 border-amber-500"
                : "bg-amber-50 border-amber-300"
            }`}
          >
            {Array.from({ length: problem.ones }, (_, i) => (
              <span
                key={i}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-amber-400 shadow-sm"
              />
            ))}
          </div>
          {step === "splitRight" ? (
            onesSlot
          ) : (
            <span className="text-sm font-extrabold text-amber-700">
              {problem.ones}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 empty:hidden">
        {/* Numbers appear only after the child has seen the picture */}
        {afterTake && (
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">
              10
            </span>
            <span className={sign}>−</span>
            <span className="text-2xl sm:text-3xl font-black text-slate-700">
              {problem.b}
            </span>
            <span className={sign}>=</span>
            {intermediateSlot}
          </div>
        )}
        {joining && (
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">
              {problem.tenMinusB}
            </span>
            <span className={sign}>+</span>
            <span className="text-2xl sm:text-3xl font-black text-amber-600">
              {problem.ones}
            </span>
            <span className={sign}>=</span>
            {finalSlot}
          </div>
        )}
      </div>
    </div>
  );
}
