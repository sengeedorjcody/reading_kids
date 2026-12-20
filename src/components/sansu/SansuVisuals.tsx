"use client";

import { useState } from "react";

const TEN_READINGS = [
  "じゅう",
  "にじゅう",
  "さんじゅう",
  "よんじゅう",
  "ごじゅう",
  "ろくじゅう",
  "ななじゅう",
  "はちじゅう",
  "きゅうじゅう",
];

const ONE_READINGS = [
  "いち",
  "に",
  "さん",
  "よん",
  "ご",
  "ろく",
  "なな",
  "はち",
  "きゅう",
];

// ============================================================================
// 1. Base-10 Blocks (Sheet 17 Back & Sheet 18 Front)
// ============================================================================
export function BaseTenBlocks({
  tens,
  ones,
  color = "yellow",
  onSpeak,
}: {
  tens: number;
  ones: number;
  color?: "gray" | "yellow";
  onSpeak: (text: string) => void;
}) {
  const [countedTens, setCountedTens] = useState<number[]>([]);
  const [countedOnes, setCountedOnes] = useState(false);

  const rodFill =
    color === "yellow"
      ? "bg-amber-300 border-amber-600"
      : "bg-slate-200 border-slate-500";
  const rodActive =
    color === "yellow"
      ? "bg-amber-400 border-amber-700 ring-2 ring-amber-400/70"
      : "bg-sky-200 border-sky-600 ring-2 ring-sky-400/70";

  const handleRodTap = (idx: number) => {
    const next = countedTens.includes(idx)
      ? countedTens.filter((i) => i !== idx)
      : [...countedTens, idx];
    setCountedTens(next);
    const count = next.length;
    if (count > 0) {
      onSpeak(TEN_READINGS[count - 1] ?? `${count * 10}`);
    }
  };

  const handleOnesTap = () => {
    setCountedOnes((prev) => {
      const next = !prev;
      if (next && ones > 0) {
        onSpeak(`いちが ${ONE_READINGS[ones - 1]}こ`);
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center gap-3 py-3">
      <div className="flex items-end justify-center gap-2 sm:gap-3 flex-wrap">
        {/* 10-rods */}
        <div className="flex items-end gap-1.5 sm:gap-2">
          {Array.from({ length: tens }).map((_, rIdx) => {
            const active = countedTens.includes(rIdx);
            return (
              <button
                key={rIdx}
                type="button"
                onClick={() => handleRodTap(rIdx)}
                title="タップして かぞえよう"
                className={`flex flex-col rounded-sm transition-transform active:scale-95 ${
                  active ? "-translate-y-1" : "hover:-translate-y-0.5"
                }`}
              >
                {Array.from({ length: 10 }).map((__, cIdx) => (
                  <div
                    key={cIdx}
                    className={`w-5 h-3.5 sm:w-6 sm:h-4 border ${
                      active ? rodActive : rodFill
                    } ${cIdx > 0 ? "-mt-px" : ""}`}
                  />
                ))}
                <span
                  className={`mt-1 text-[11px] font-extrabold text-center ${
                    active ? "text-emerald-600" : "text-slate-400"
                  }`}
                >
                  {active ? "10" : "•"}
                </span>
              </button>
            );
          })}
        </div>

        {/* 1-blocks stack */}
        {ones > 0 && (
          <button
            type="button"
            onClick={handleOnesTap}
            title="タップして かぞえよう"
            className={`ml-3 sm:ml-4 flex flex-col rounded-sm transition-transform active:scale-95 ${
              countedOnes ? "-translate-y-1" : "hover:-translate-y-0.5"
            }`}
          >
            {Array.from({ length: ones }).map((_, cIdx) => (
              <div
                key={cIdx}
                className={`w-5 h-3.5 sm:w-6 sm:h-4 border ${
                  countedOnes ? rodActive : rodFill
                } ${cIdx > 0 ? "-mt-px" : ""}`}
              />
            ))}
            <span
              className={`mt-1 text-[11px] font-extrabold text-center ${
                countedOnes ? "text-pink-600" : "text-slate-400"
              }`}
            >
              {countedOnes ? `${ones}` : "•"}
            </span>
          </button>
        )}
      </div>

      <p className="text-xs text-slate-500 font-medium">
        👆 ブロックを タップすると かぞえられるよ（Дарж тоолоорой）
        {countedTens.length > 0 && (
          <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">
            10 × {countedTens.length} = {countedTens.length * 10}
            {countedOnes && ones > 0 ? ` + ${ones} = ${countedTens.length * 10 + ones}` : ""}
          </span>
        )}
      </p>
    </div>
  );
}

// ============================================================================
// 2. Candy Counter (Sheet 17 Front — Problem 1: 37 candies, circle 10s!)
// ============================================================================
const CANDY_COLORS = [
  "#f43f5e",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
];

function CandySvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 44 24" className="w-8 h-5 sm:w-10 sm:h-6 drop-shadow-sm">
      {/* Left wrapper */}
      <polygon points="2,6 11,12 2,18" fill={color} opacity="0.85" />
      {/* Right wrapper */}
      <polygon points="42,6 33,12 42,18" fill={color} opacity="0.85" />
      {/* Candy body */}
      <ellipse cx="22" cy="12" rx="12" ry="8" fill={color} />
      {/* Shine stripe */}
      <ellipse cx="20" cy="9.5" rx="6" ry="2.2" fill="#ffffff" opacity="0.45" />
    </svg>
  );
}

export function CandyCounter({
  tens,
  ones,
  onSpeak,
}: {
  tens: number;
  ones: number;
  onSpeak: (text: string) => void;
}) {
  const [circled, setCircled] = useState<number[]>([]);
  const [showLooseCount, setShowLooseCount] = useState(false);

  const toggleGroup = (gIdx: number) => {
    const isAlready = circled.includes(gIdx);
    const next = isAlready
      ? circled.filter((i) => i !== gIdx)
      : [...circled, gIdx];
    setCircled(next);
    if (!isAlready) {
      onSpeak(`${TEN_READINGS[next.length - 1] ?? next.length * 10}！`);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {/* Groups of 10 */}
        {Array.from({ length: tens }).map((_, gIdx) => {
          const isCircled = circled.includes(gIdx);
          return (
            <button
              key={gIdx}
              type="button"
              onClick={() => toggleGroup(gIdx)}
              className={`relative rounded-3xl p-2.5 sm:p-3 transition-all active:scale-95 ${
                isCircled
                  ? "bg-rose-50 border-[3px] border-rose-500 shadow-md"
                  : "bg-slate-50 border-2 border-dashed border-slate-300 hover:border-rose-300"
              }`}
            >
              <div className="grid grid-cols-3 gap-1">
                {Array.from({ length: 10 }).map((__, cIdx) => (
                  <div
                    key={cIdx}
                    className={cIdx === 9 ? "col-start-2" : ""}
                  >
                    <CandySvg
                      color={CANDY_COLORS[(gIdx * 3 + cIdx) % CANDY_COLORS.length]}
                    />
                  </div>
                ))}
              </div>
              <span
                className={`mt-1.5 block text-xs font-extrabold ${
                  isCircled ? "text-rose-600" : "text-slate-400"
                }`}
              >
                {isCircled ? "⭕ 10こ！" : "タップで ○"}
              </span>
            </button>
          );
        })}

        {/* Loose ones */}
        {ones > 0 && (
          <button
            type="button"
            onClick={() => {
              setShowLooseCount((p) => !p);
              onSpeak(`ばらが ${ONE_READINGS[ones - 1]}こ`);
            }}
            className={`rounded-3xl p-2.5 sm:p-3 transition-all active:scale-95 ${
              showLooseCount
                ? "bg-amber-50 border-2 border-amber-400 shadow-sm"
                : "bg-slate-50/70 border-2 border-transparent hover:border-amber-200"
            }`}
          >
            <div className="grid grid-cols-3 gap-1">
              {Array.from({ length: ones }).map((_, cIdx) => (
                <div key={cIdx} className={cIdx === 6 ? "col-start-2" : ""}>
                  <CandySvg color={CANDY_COLORS[(cIdx + 2) % CANDY_COLORS.length]} />
                </div>
              ))}
            </div>
            <span
              className={`mt-1.5 block text-xs font-extrabold ${
                showLooseCount ? "text-amber-600" : "text-slate-400"
              }`}
            >
              {showLooseCount ? `ばら ${ones}こ` : "ばら"}
            </span>
          </button>
        )}
      </div>

      <div className="text-xs font-bold text-slate-500">
        {circled.length === tens ? (
          <span className="text-emerald-600">
            ✨ 10この まとまりを {tens}つ かこめたね！（10-ын {tens} багц тойрууллаа!）
          </span>
        ) : (
          <span>
            👆 10この まとまりを タップして ○で かこもう！（{circled.length}/{tens}）
          </span>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. Egg Cartons Counter (Sheet 17 Front — Problem 2: 4 cartons + 10 loose = 50)
// ============================================================================
export function EggCounter({
  cartons,
  loose,
  onSpeak,
}: {
  cartons: number;
  loose: number;
  onSpeak: (text: string) => void;
}) {
  const [countedCartons, setCountedCartons] = useState<number[]>([]);
  const [looseCircled, setLooseCircled] = useState(false);

  const toggleCarton = (idx: number) => {
    const isAlready = countedCartons.includes(idx);
    const next = isAlready
      ? countedCartons.filter((i) => i !== idx)
      : [...countedCartons, idx];
    setCountedCartons(next);
    const totalTens = next.length + (looseCircled ? 1 : 0);
    if (!isAlready && totalTens > 0) {
      onSpeak(`${TEN_READINGS[totalTens - 1]}！`);
    }
  };

  const toggleLoose = () => {
    const next = !looseCircled;
    setLooseCircled(next);
    if (next) {
      const totalTens = countedCartons.length + 1;
      onSpeak(
        `ばらも じゅっこ！あわせて ${TEN_READINGS[totalTens - 1] ?? totalTens * 10}！`
      );
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div className="flex flex-wrap items-center justify-center gap-4">
        {/* 4 cartons of 10 eggs */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {Array.from({ length: cartons }).map((_, idx) => {
            const active = countedCartons.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleCarton(idx)}
                className={`rounded-2xl p-2 transition-all active:scale-95 ${
                  active
                    ? "bg-amber-100 border-[3px] border-amber-500 shadow-md"
                    : "bg-amber-50/70 border-2 border-amber-300 hover:border-amber-400"
                }`}
              >
                <div className="grid grid-cols-5 gap-1">
                  {Array.from({ length: 10 }).map((__, eIdx) => (
                    <div
                      key={eIdx}
                      className="w-4 h-5 sm:w-5 sm:h-6 rounded-full bg-white border border-amber-400 shadow-inner"
                    />
                  ))}
                </div>
                <span
                  className={`mt-1 block text-[11px] font-extrabold ${
                    active ? "text-amber-700" : "text-amber-600/70"
                  }`}
                >
                  {active ? "⭕ 10こ" : "10こ パック"}
                </span>
              </button>
            );
          })}
        </div>

        {/* 10 loose eggs */}
        <button
          type="button"
          onClick={toggleLoose}
          className={`rounded-full p-4 sm:p-5 transition-all active:scale-95 ${
            looseCircled
              ? "bg-emerald-50 border-[3px] border-emerald-500 shadow-md"
              : "bg-slate-50 border-2 border-dashed border-slate-300 hover:border-emerald-400"
          }`}
        >
          <div className="grid grid-cols-4 gap-1.5 items-center justify-items-center">
            {Array.from({ length: loose }).map((_, idx) => (
              <div
                key={idx}
                className={`w-4 h-5 sm:w-5 sm:h-6 rounded-full bg-white border-2 border-slate-300 shadow-sm ${
                  idx === 8 ? "col-start-2" : ""
                }`}
              />
            ))}
          </div>
          <span
            className={`mt-2 block text-xs font-extrabold ${
              looseCircled ? "text-emerald-700" : "text-slate-500"
            }`}
          >
            {looseCircled ? "⭕ ばらも 10こ！" : "ばらの たまご（タップ）"}
          </span>
        </button>
      </div>

      <p className="text-xs font-bold text-slate-500">
        👆 パックや ばらの たまごを タップして かぞえよう！
        {(countedCartons.length > 0 || looseCircled) && (
          <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
            いま {(countedCartons.length + (looseCircled ? 1 : 0)) * 10}こ
          </span>
        )}
      </p>
    </div>
  );
}

// ============================================================================
// 4. Pencil Choice Illustrations (Sheet 18 Back — つかう力: あ / い / う)
// ============================================================================
function PencilBox10() {
  return (
    <svg viewBox="0 0 56 76" className="w-12 h-16 sm:w-14 sm:h-20">
      {/* Pencils peeking out */}
      {[8, 16, 24, 32, 40].map((x, i) => (
        <g key={i}>
          <rect
            x={x}
            y="8"
            width="6"
            height="24"
            rx="1"
            fill={i % 2 === 0 ? "#f59e0b" : "#38bdf8"}
            stroke="#334155"
            strokeWidth="1"
          />
          <polygon points={`${x},8 ${x + 3},2 ${x + 6},8`} fill="#fde68a" stroke="#334155" strokeWidth="0.8" />
        </g>
      ))}
      {/* Box body */}
      <rect
        x="4"
        y="24"
        width="48"
        height="48"
        rx="5"
        fill="#fef3c7"
        stroke="#b45309"
        strokeWidth="2"
      />
      <circle cx="28" cy="48" r="14" fill="#f59e0b" />
      <text
        x="28"
        y="53"
        textAnchor="middle"
        fontSize="14"
        fontWeight="900"
        fill="#ffffff"
      >
        10
      </text>
    </svg>
  );
}

function LoosePencil({ tilt = 0 }: { tilt?: number }) {
  return (
    <svg
      viewBox="0 0 18 64"
      className="w-3.5 h-12 sm:w-4 sm:h-14"
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <polygon points="4,12 9,2 14,12" fill="#fde68a" stroke="#334155" strokeWidth="1" />
      <polygon points="7.5,5 9,2 10.5,5" fill="#1e293b" />
      <rect x="4" y="12" width="10" height="44" fill="#fb7185" stroke="#334155" strokeWidth="1.2" />
      <rect x="4" y="54" width="10" height="7" rx="2" fill="#f472b6" stroke="#334155" strokeWidth="1" />
    </svg>
  );
}

function BundleOf2() {
  return (
    <svg viewBox="0 0 28 52" className="w-6 h-11 sm:w-7 sm:h-12">
      <rect x="4" y="6" width="8" height="40" rx="1" fill="#60a5fa" stroke="#334155" strokeWidth="1" />
      <rect x="14" y="6" width="8" height="40" rx="1" fill="#34d399" stroke="#334155" strokeWidth="1" />
      <polygon points="4,6 8,1 12,6" fill="#fde68a" stroke="#334155" strokeWidth="0.8" />
      <polygon points="14,6 18,1 22,6" fill="#fde68a" stroke="#334155" strokeWidth="0.8" />
      <rect x="2" y="20" width="22" height="12" rx="3" fill="#475569" />
      <text x="13" y="29" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">
        2
      </text>
    </svg>
  );
}

export function PencilChoiceIllustration({
  kind,
}: {
  kind: "one-ten-three" | "two-tens-three" | "ten-twos-three";
}) {
  if (kind === "one-ten-three") {
    return (
      <div className="flex items-end justify-center gap-2 py-2 min-h-[96px]">
        <PencilBox10 />
        <div className="flex items-end gap-0.5 pb-1">
          <LoosePencil tilt={8} />
          <LoosePencil tilt={14} />
          <LoosePencil tilt={6} />
        </div>
      </div>
    );
  }
  if (kind === "two-tens-three") {
    return (
      <div className="flex items-end justify-center gap-1.5 py-2 min-h-[96px]">
        <PencilBox10 />
        <PencilBox10 />
        <div className="flex items-end gap-0.5 pb-1">
          <LoosePencil tilt={8} />
          <LoosePencil tilt={14} />
          <LoosePencil tilt={6} />
        </div>
      </div>
    );
  }
  // ten-twos-three
  return (
    <div className="flex items-center justify-center gap-1.5 py-1 min-h-[96px]">
      <div className="grid grid-cols-5 gap-0.5">
        {Array.from({ length: 10 }).map((_, i) => (
          <BundleOf2 key={i} />
        ))}
      </div>
      <div className="flex items-end gap-0.5">
        <LoosePencil tilt={8} />
        <LoosePencil tilt={12} />
        <LoosePencil tilt={6} />
      </div>
    </div>
  );
}
