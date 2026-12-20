"use client";

import type { TextPart } from "@/data/sansuChapters";

interface RubyTextProps {
  parts: TextPart[];
  /** Values currently entered in each blank (by blank index) */
  blankValues?: string[];
  /** Currently active blank index */
  activeBlank?: number | null;
  /** Whether each blank is marked right / wrong / idle */
  blankStatus?: Array<"idle" | "correct" | "wrong">;
  /** Called when user taps a blank box */
  onSelectBlank?: (index: number) => void;
  /** Whether to show 十 / 一 place-value hints above 2-digit numbers */
  showPlaceHint?: boolean;
  /** In read-only mode, show answers or empty squares */
  readOnlyAnswers?: string[];
}

export function RubyText({
  parts,
  blankValues = [],
  activeBlank = null,
  blankStatus = [],
  onSelectBlank,
  showPlaceHint = false,
  readOnlyAnswers,
}: RubyTextProps) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-y-2 leading-[2.2]">
      {parts.map((part, idx) => {
        if (part.type === "text") {
          return (
            <span key={idx} className="whitespace-pre-wrap">
              {part.text}
            </span>
          );
        }

        if (part.type === "ruby") {
          return (
            <ruby key={idx} className="mx-0.5 font-bold">
              {part.text}
              <rt>{part.ruby}</rt>
            </ruby>
          );
        }

        if (part.type === "number") {
          if (showPlaceHint && part.showPlaceHint && part.value.length === 2) {
            return (
              <span
                key={idx}
                className="inline-flex items-baseline mx-0.5 font-black tracking-tight"
              >
                <ruby>
                  {part.value[0]}
                  <rt className="!text-emerald-600">十</rt>
                </ruby>
                <ruby>
                  {part.value[1]}
                  <rt className="!text-sky-600">一</rt>
                </ruby>
              </span>
            );
          }
          return (
            <span key={idx} className="font-black mx-0.5">
              {part.value}
            </span>
          );
        }

        if (part.type === "blank-icon") {
          return (
            <span
              key={idx}
              className="inline-block w-6 h-5 sm:w-7 sm:h-6 border-2 border-slate-700 rounded-sm align-middle mx-1 bg-white"
              aria-label="しかく"
            />
          );
        }

        // Interactive or read-only blank box
        const bIdx = part.index;
        if (readOnlyAnswers) {
          const ans = readOnlyAnswers[bIdx];
          return (
            <span
              key={idx}
              className="inline-flex items-center justify-center min-w-[2.4rem] h-9 px-2 mx-1 rounded-lg border-2 border-emerald-400 bg-emerald-50 text-emerald-700 font-black align-middle"
            >
              {ans ?? "□"}
            </span>
          );
        }

        const val = blankValues[bIdx] ?? "";
        const isActive = activeBlank === bIdx;
        const status = blankStatus[bIdx] ?? "idle";

        let boxStyle =
          "border-slate-400 bg-white text-slate-900 hover:border-emerald-400";
        if (status === "correct") {
          boxStyle =
            "border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200";
        } else if (status === "wrong") {
          boxStyle =
            "border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-200 animate-pulse";
        } else if (isActive) {
          boxStyle =
            "border-emerald-500 bg-emerald-50/70 text-slate-900 ring-4 ring-emerald-300/60 scale-105";
        }

        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectBlank?.(bIdx)}
            className={`inline-flex items-center justify-center min-w-[3.2rem] sm:min-w-[3.6rem] h-11 sm:h-12 px-2.5 mx-1.5 rounded-xl border-2 font-black text-xl sm:text-2xl align-middle transition-all ${boxStyle}`}
          >
            {val || (
              <span className="text-slate-300 text-base font-bold">?</span>
            )}
          </button>
        );
      })}
    </span>
  );
}
