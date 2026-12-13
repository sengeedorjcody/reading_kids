"use client";

import { motion } from "framer-motion";

interface KidNumpadProps {
  onDigit: (digit: number) => void;
  onBackspace: () => void;
  onClear: () => void;
  clearLabel: string;
  disabled?: boolean;
}

const DIGITS_TOP = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function KidNumpad({
  onDigit,
  onBackspace,
  onClear,
  clearLabel,
  disabled = false,
}: KidNumpadProps) {
  return (
    <div
      className="w-full max-w-sm mx-auto select-none touch-manipulation"
      aria-label="Number pad"
    >
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {DIGITS_TOP.map((num) => (
          <motion.button
            key={num}
            type="button"
            disabled={disabled}
            whileTap={disabled ? undefined : { scale: 0.93, y: 2 }}
            onClick={() => onDigit(num)}
            className="h-14 sm:h-16 rounded-2xl bg-white hover:bg-rose-50 active:bg-rose-100 text-slate-800 text-2xl sm:text-3xl font-black border-2 border-slate-200 border-b-4 border-b-slate-300 shadow-sm transition-colors disabled:opacity-45 disabled:pointer-events-none flex items-center justify-center"
          >
            {num}
          </motion.button>
        ))}

        {/* Clear button */}
        <motion.button
          type="button"
          disabled={disabled}
          whileTap={disabled ? undefined : { scale: 0.93, y: 2 }}
          onClick={onClear}
          className="h-14 sm:h-16 rounded-2xl bg-amber-100 hover:bg-amber-200/80 active:bg-amber-200 text-amber-800 text-sm sm:text-base font-extrabold border-2 border-amber-200 border-b-4 border-b-amber-300 shadow-sm transition-colors disabled:opacity-45 disabled:pointer-events-none flex items-center justify-center"
        >
          {clearLabel}
        </motion.button>

        {/* Zero button */}
        <motion.button
          type="button"
          disabled={disabled}
          whileTap={disabled ? undefined : { scale: 0.93, y: 2 }}
          onClick={() => onDigit(0)}
          className="h-14 sm:h-16 rounded-2xl bg-white hover:bg-rose-50 active:bg-rose-100 text-slate-800 text-2xl sm:text-3xl font-black border-2 border-slate-200 border-b-4 border-b-slate-300 shadow-sm transition-colors disabled:opacity-45 disabled:pointer-events-none flex items-center justify-center"
        >
          0
        </motion.button>

        {/* Backspace button */}
        <motion.button
          type="button"
          disabled={disabled}
          whileTap={disabled ? undefined : { scale: 0.93, y: 2 }}
          onClick={onBackspace}
          aria-label="Backspace"
          className="h-14 sm:h-16 rounded-2xl bg-sky-100 hover:bg-sky-200/80 active:bg-sky-200 text-sky-800 text-2xl font-black border-2 border-sky-200 border-b-4 border-b-sky-300 shadow-sm transition-colors disabled:opacity-45 disabled:pointer-events-none flex items-center justify-center"
        >
          ⌫
        </motion.button>
      </div>
    </div>
  );
}
