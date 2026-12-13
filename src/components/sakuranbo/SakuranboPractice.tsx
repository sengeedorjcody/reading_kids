"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DEFAULT_ADDITION_PROBLEM,
  DEFAULT_SUBTRACTION_PROBLEM,
  SAKURANBO_STRINGS,
  generateProblem,
  getExpectedValueForStep,
  getNextStep,
  type SakuranboLocale,
  type SakuranboMode,
  type SakuranboProblem,
  type SakuranboStep,
} from "@/lib/sakuranbo";
import TenFrameHint from "./TenFrameHint";
import KidNumpad from "./KidNumpad";
import ConfettiBurst from "./ConfettiBurst";

interface CircleSlotProps {
  value: string | number | null;
  active: boolean;
  solved: boolean;
  shaking: boolean;
  highlightColor?: "emerald" | "sky" | "amber" | "rose" | "none";
  size?: "md" | "lg";
  placeholder?: string;
}

function CircleSlot({
  value,
  active,
  solved,
  shaking,
  highlightColor = "none",
  size = "md",
  placeholder = "?",
}: CircleSlotProps) {
  const sizeClass =
    size === "lg"
      ? "w-16 h-16 sm:w-20 sm:h-20 text-3xl sm:text-4xl"
      : "w-14 h-14 sm:w-16 sm:h-16 text-2xl sm:text-3xl";

  const highlightRing =
    highlightColor === "emerald"
      ? "bg-emerald-100 border-emerald-400 text-emerald-800 ring-4 ring-emerald-200/80"
      : highlightColor === "sky"
        ? "bg-sky-100 border-sky-400 text-sky-800 ring-4 ring-sky-200/80"
        : highlightColor === "amber"
          ? "bg-amber-100 border-amber-400 text-amber-800 ring-4 ring-amber-200/80"
          : highlightColor === "rose"
            ? "bg-rose-100 border-rose-400 text-rose-800 ring-4 ring-rose-200/80"
            : solved
              ? "bg-emerald-50 border-emerald-300 text-emerald-700"
              : "bg-slate-50 border-slate-200 text-slate-300";

  return (
    <div className="relative flex items-center justify-center">
      {/* Pulsing ring when active */}
      {active && !shaking && (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.16, 1], opacity: [0.65, 0.2, 0.65] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full border-4 border-rose-400 pointer-events-none"
        />
      )}

      <motion.div
        animate={
          shaking
            ? { x: [0, -8, 8, -6, 6, -3, 3, 0] }
            : solved
              ? { scale: [0.85, 1.12, 1], x: 0 }
              : { x: 0, scale: 1 }
        }
        transition={
          shaking
            ? { duration: 0.36, ease: "easeInOut" }
            : { type: "spring", stiffness: 420, damping: 20 }
        }
        className={`${sizeClass} rounded-full border-[3px] font-black flex items-center justify-center select-none transition-colors shadow-sm ${
          shaking
            ? "bg-rose-100 border-rose-400 text-rose-600"
            : active
              ? "bg-white border-rose-400 text-rose-600 shadow-md"
              : highlightRing
        }`}
      >
        {value !== null && value !== "" ? (
          <span>{value}</span>
        ) : (
          <span className={active ? "text-rose-300" : "text-slate-300"}>
            {placeholder}
          </span>
        )}
      </motion.div>
    </div>
  );
}

/** Clean SVG cherry stems connecting target number to two cherry circles */
function CherryStemsSVG({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 160 50"
      className="w-full h-10 sm:h-12 overflow-visible pointer-events-none"
      aria-hidden="true"
    >
      {/* Cute cherry leaf at stem junction */}
      <motion.path
        d="M80 6 C88 0, 98 2, 100 9 C92 12, 84 11, 80 6 Z"
        fill="#34d399"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, type: "spring", stiffness: 320 }}
      />
      {/* Left curved stem */}
      <motion.path
        d="M80 4 C74 22, 48 28, 36 48"
        fill="none"
        stroke={active ? "#f43f5e" : "#fb7185"}
        strokeWidth="3.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      />
      {/* Right curved stem */}
      <motion.path
        d="M80 4 C86 22, 112 28, 124 48"
        fill="none"
        stroke={active ? "#f43f5e" : "#fb7185"}
        strokeWidth="3.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      />
      {/* Stem knot dot */}
      <circle cx="80" cy="4" r="3.5" fill="#10b981" />
    </svg>
  );
}

export interface SakuranboPracticeProps {
  initialLocale?: SakuranboLocale;
  initialMode?: SakuranboMode;
}

export default function SakuranboPractice({
  initialLocale = "mn",
  initialMode = "addition",
}: SakuranboPracticeProps) {
  const [locale, setLocale] = useState<SakuranboLocale>(initialLocale);
  const [mode, setMode] = useState<SakuranboMode>(initialMode);
  const [helperOn, setHelperOn] = useState<boolean>(true);
  const [showHint, setShowHint] = useState<boolean>(false);

  const [problem, setProblem] = useState<SakuranboProblem>(() =>
    initialMode === "addition"
      ? DEFAULT_ADDITION_PROBLEM
      : DEFAULT_SUBTRACTION_PROBLEM
  );
  const [problemKey, setProblemKey] = useState<number>(0);

  const [step, setStep] = useState<SakuranboStep>("splitLeft");
  const [inputBuffer, setInputBuffer] = useState<string>("");
  const [shaking, setShaking] = useState<boolean>(false);

  // Gamification counters
  const [stars, setStars] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [celebrationIndex, setCelebrationIndex] = useState<number>(0);

  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const t = SAKURANBO_STRINGS[locale];

  // Hydrate saved stars and language preference safely on client
  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem("sakuranbo_locale");
      if (
        savedLocale === "mn" ||
        savedLocale === "ja" ||
        savedLocale === "en"
      ) {
        setLocale(savedLocale);
      }
      const savedStars = localStorage.getItem("sakuranbo_stars");
      if (savedStars) {
        const parsed = parseInt(savedStars, 10);
        if (!Number.isNaN(parsed) && parsed > 0) setStars(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleLocaleChange = (nextLocale: SakuranboLocale) => {
    setLocale(nextLocale);
    try {
      localStorage.setItem("sakuranbo_locale", nextLocale);
    } catch {
      // ignore storage errors
    }
  };

  const clearShakeTimer = useCallback(() => {
    if (shakeTimerRef.current) {
      clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearShakeTimer();
  }, [clearShakeTimer]);

  const startNewProblem = useCallback(
    (targetMode: SakuranboMode, useHelper: boolean, prev?: SakuranboProblem) => {
      clearShakeTimer();
      const next = generateProblem(targetMode, prev);
      setProblem(next);
      setProblemKey((k) => k + 1);
      setStep(useHelper ? "splitLeft" : "finalAnswer");
      setInputBuffer("");
      setShaking(false);
    },
    [clearShakeTimer]
  );

  const handleModeChange = (nextMode: SakuranboMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    clearShakeTimer();
    const nextProblem =
      nextMode === "addition"
        ? DEFAULT_ADDITION_PROBLEM
        : DEFAULT_SUBTRACTION_PROBLEM;
    setProblem(nextProblem);
    setProblemKey((k) => k + 1);
    setStep(helperOn ? "splitLeft" : "finalAnswer");
    setInputBuffer("");
    setShaking(false);
  };

  const handleToggleHelper = () => {
    const nextHelper = !helperOn;
    setHelperOn(nextHelper);
    clearShakeTimer();
    setInputBuffer("");
    setShaking(false);
    if (step !== "complete") {
      setStep(nextHelper ? "splitLeft" : "finalAnswer");
    }
  };

  const handleNext = useCallback(() => {
    startNewProblem(mode, helperOn, problem);
  }, [mode, helperOn, problem, startNewProblem]);

  const triggerGentleError = useCallback(
    (wrongDisplay: string) => {
      clearShakeTimer();
      setInputBuffer(wrongDisplay);
      setShaking(true);
      shakeTimerRef.current = setTimeout(() => {
        setShaking(false);
        setInputBuffer("");
      }, 360);
    },
    [clearShakeTimer]
  );

  const handleDigit = useCallback(
    (digit: number) => {
      if (step === "complete") return;
      const expected = getExpectedValueForStep(problem, step);
      if (expected === null) return;

      // If currently recovering from a shake, reset immediately so fast taps work smoothly
      const currentBuffer = shaking ? "" : inputBuffer;
      if (shaking) {
        clearShakeTimer();
        setShaking(false);
      }

      const expectedStr = String(expected);
      const nextBuffer = currentBuffer + String(digit);

      // Exact match -> advance immediately!
      if (nextBuffer === expectedStr) {
        const nextStep = getNextStep(problem, step, helperOn);
        setInputBuffer("");
        setStep(nextStep);

        if (nextStep === "complete") {
          setStars((prev) => {
            const updated = prev + 1;
            try {
              localStorage.setItem("sakuranbo_stars", String(updated));
            } catch {
              // ignore
            }
            return updated;
          });
          setStreak((prev) => prev + 1);
          setCelebrationIndex((prev) => (prev + 1) % 4);
        }
        return;
      }

      // Valid prefix for a 2-digit expected number (e.g., typed "1" for "13" or "10")
      if (expectedStr.startsWith(nextBuffer)) {
        setInputBuffer(nextBuffer);
        return;
      }

      // Otherwise wrong digit -> gentle shake & clear
      triggerGentleError(nextBuffer);
    },
    [step, problem, shaking, inputBuffer, clearShakeTimer, helperOn, triggerGentleError]
  );

  const handleBackspace = useCallback(() => {
    if (step === "complete") return;
    clearShakeTimer();
    setShaking(false);
    setInputBuffer((prev) => prev.slice(0, -1));
  }, [step, clearShakeTimer]);

  const handleClear = useCallback(() => {
    if (step === "complete") return;
    clearShakeTimer();
    setShaking(false);
    setInputBuffer("");
  }, [step, clearShakeTimer]);

  // Support physical keyboard on desktop without needing an <input>
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        handleDigit(Number(e.key));
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleClear();
      } else if ((e.key === "Enter" || e.key === " ") && step === "complete") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDigit, handleBackspace, handleClear, handleNext, step]);

  // Derived visibility flags for guided steps
  const splitLeftSolved =
    helperOn &&
    (step === "splitRight" ||
      step === "intermediate" ||
      step === "finalAnswer" ||
      step === "complete");
  const splitRightSolved =
    helperOn &&
    (step === "intermediate" || step === "finalAnswer" || step === "complete");
  const intermediateSolved =
    helperOn &&
    problem.mode === "subtraction" &&
    (step === "finalAnswer" || step === "complete");
  const isComplete = step === "complete";

  // Helper instruction prompt for the active step
  const getStepPrompt = (): string => {
    if (isComplete) return t.celebrations[celebrationIndex % t.celebrations.length];
    if (!helperOn) return t.mentalPrompt;

    if (problem.mode === "addition") {
      if (step === "splitLeft") return t.steps.addSplitLeft(problem.a, problem.b);
      if (step === "splitRight")
        return t.steps.addSplitRight(problem.b, problem.neededToMake10);
      return t.steps.addFinal(problem.remainder);
    } else {
      if (step === "splitLeft") return t.steps.subSplitLeft(problem.a);
      if (step === "splitRight") return t.steps.subSplitRight(problem.a);
      if (step === "intermediate") return t.steps.subIntermediate(problem.b);
      return t.steps.subFinal(problem.tenMinusB, problem.ones);
    }
  };

  // Determine value to render inside each circle
  const splitLeftValue =
    step === "splitLeft"
      ? inputBuffer || null
      : splitLeftSolved
        ? problem.mode === "addition"
          ? problem.neededToMake10
          : 10
        : null;

  const splitRightValue =
    step === "splitRight"
      ? inputBuffer || null
      : splitRightSolved
        ? problem.mode === "addition"
          ? problem.remainder
          : problem.ones
        : null;

  const intermediateValue =
    problem.mode === "subtraction"
      ? step === "intermediate"
        ? inputBuffer || null
        : intermediateSolved
          ? problem.tenMinusB
          : null
      : null;

  const finalAnswerValue =
    step === "finalAnswer"
      ? inputBuffer || null
      : isComplete
        ? problem.answer
        : null;

  // Highlight states for teaching visual connections
  const highlightMake10 =
    helperOn &&
    problem.mode === "addition" &&
    (step === "finalAnswer" || step === "complete");
  const highlightSubTenMinusB =
    helperOn && problem.mode === "subtraction" && step === "intermediate";
  const highlightSubAddOnes =
    helperOn &&
    problem.mode === "subtraction" &&
    (step === "finalAnswer" || step === "complete");

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Main pastel card */}
      <div className="relative rounded-[2rem] bg-[#fffaf5] text-slate-800 shadow-2xl border-4 border-rose-200/80 overflow-hidden p-4 sm:p-6 space-y-4 sm:space-y-5">
        {/* Confetti overlay on completion */}
        <AnimatePresence>
          {isComplete && <ConfettiBurst key={`confetti-${problemKey}`} />}
        </AnimatePresence>

        {/* Top header: Title + Locale + Score Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl sm:text-4xl" aria-hidden="true">
              🍒
            </span>
            <div>
              <h1 className="text-lg sm:text-2xl font-black text-rose-600 leading-tight">
                {t.title}
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-slate-500">
                {t.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language switcher */}
            <div
              className="flex rounded-full bg-rose-100/80 p-0.5 text-xs font-bold"
              role="group"
              aria-label="Language"
            >
              {(["mn", "ja", "en"] as SakuranboLocale[]).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => handleLocaleChange(loc)}
                  className={`px-2.5 py-1 rounded-full transition-colors ${
                    locale === loc
                      ? "bg-rose-500 text-white shadow-sm"
                      : "text-rose-700/80 hover:text-rose-700"
                  }`}
                >
                  {loc === "mn" ? "МОН" : loc === "ja" ? "日本語" : "EN"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Gamification + Mode Tabs row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Mode Tabs */}
          <div className="flex rounded-2xl bg-slate-100 p-1 gap-1 flex-1 sm:flex-initial">
            <button
              type="button"
              onClick={() => handleModeChange("addition")}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-sm sm:text-base font-extrabold transition-all ${
                mode === "addition"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-slate-600 hover:bg-white/70"
              }`}
            >
              {t.additionTab}
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("subtraction")}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-sm sm:text-base font-extrabold transition-all ${
                mode === "subtraction"
                  ? "bg-sky-500 text-white shadow-sm"
                  : "text-slate-600 hover:bg-white/70"
              }`}
            >
              {t.subtractionTab}
            </button>
          </div>

          {/* Star & Streak badges */}
          <div className="flex items-center gap-2">
            <motion.div
              key={`stars-${stars}`}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 border-2 border-amber-200 text-amber-800 font-black text-sm"
            >
              <span>⭐</span>
              <span>{stars}</span>
            </motion.div>
            <motion.div
              key={`streak-${streak}`}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-100 border-2 border-orange-200 text-orange-700 font-black text-sm"
            >
              <span>🔥</span>
              <span>{streak}</span>
            </motion.div>
          </div>
        </div>

        {/* Controls row: Sakuranbo Helper Toggle + 10-Frame Hint Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50/70 rounded-2xl px-3.5 py-2.5 border border-rose-100">
          {/* Sakuranbo Helper Toggle */}
          <button
            type="button"
            onClick={handleToggleHelper}
            className="flex items-center gap-2.5 text-sm font-bold text-slate-700"
            aria-pressed={helperOn}
          >
            <span>🍒 {t.helperLabel}</span>
            <span
              className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${
                helperOn ? "bg-emerald-400" : "bg-slate-300"
              }`}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 500, damping: 32 }}
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm ${
                  helperOn ? "translate-x-8" : "translate-x-1"
                }`}
              />
            </span>
            <span
              className={`text-xs font-black ${
                helperOn ? "text-emerald-600" : "text-slate-400"
              }`}
            >
              {helperOn ? t.helperOn : t.helperOff}
            </span>
          </button>

          {/* 10-Frame Hint Toggle */}
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-colors flex items-center gap-1.5 ${
              showHint
                ? "bg-amber-200 border-amber-300 text-amber-900"
                : "bg-white border-amber-200 text-amber-700 hover:bg-amber-50"
            }`}
          >
            <span>💡</span>
            <span>{showHint ? t.hintHide : t.hintShow}</span>
          </button>
        </div>

        {/* Active Step Prompt Pill */}
        <motion.div
          key={`${problemKey}-${step}-${helperOn}`}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-center py-2 px-4 rounded-2xl font-extrabold text-sm sm:text-base transition-colors ${
            isComplete
              ? "bg-emerald-100 text-emerald-700 border-2 border-emerald-300"
              : "bg-sky-50 text-sky-800 border-2 border-sky-200/80"
          }`}
        >
          {getStepPrompt()}
        </motion.div>

        {/* Visual Ten-Frame Hint (Collapsible) */}
        <AnimatePresence initial={false}>
          {showHint && (
            <TenFrameHint
              problem={problem}
              step={step}
              helperOn={helperOn}
              t={t}
            />
          )}
        </AnimatePresence>

        {/* Main Interactive Sakuranbo Board */}
        <motion.div
          key={`board-${problemKey}`}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.22 }}
          className="rounded-3xl bg-white border-2 border-rose-100 shadow-inner p-4 sm:p-6 flex flex-col items-center gap-5"
        >
          {problem.mode === "addition" ? (
            /* ================= ADDITION DIAGRAM ================= */
            <>
              <div className="flex items-start justify-center gap-2 sm:gap-4">
                {/* Number A */}
                <motion.div
                  animate={
                    highlightMake10
                      ? { scale: [1, 1.08, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.45 }}
                  className={`h-16 sm:h-20 w-16 sm:w-20 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl font-black border-[3px] transition-colors ${
                    highlightMake10
                      ? "bg-emerald-100 border-emerald-400 text-emerald-700 ring-4 ring-emerald-200/70"
                      : "bg-rose-50 border-rose-200 text-slate-800"
                  }`}
                >
                  {problem.a}
                </motion.div>

                {/* Plus sign */}
                <div className="h-16 sm:h-20 flex items-center text-3xl sm:text-4xl font-black text-rose-400">
                  +
                </div>

                {/* Number B + Cherry Split Column */}
                <div className="flex flex-col items-center w-[136px] sm:w-[164px]">
                  <div className="h-16 sm:h-20 w-16 sm:w-20 rounded-2xl bg-sky-50 border-[3px] border-sky-200 text-slate-800 flex items-center justify-center text-4xl sm:text-5xl font-black">
                    {problem.b}
                  </div>

                  {/* Sakuranbo cherry stems & two circles */}
                  <AnimatePresence>
                    {helperOn && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="w-full flex flex-col items-center overflow-visible"
                      >
                        <CherryStemsSVG
                          active={step === "splitLeft" || step === "splitRight"}
                        />
                        <div className="flex items-center justify-between w-full px-1">
                          <CircleSlot
                            value={splitLeftValue}
                            active={step === "splitLeft"}
                            solved={splitLeftSolved}
                            shaking={shaking && step === "splitLeft"}
                            highlightColor={highlightMake10 ? "emerald" : "none"}
                          />
                          <CircleSlot
                            value={splitRightValue}
                            active={step === "splitRight"}
                            solved={splitRightSolved}
                            shaking={shaking && step === "splitRight"}
                            highlightColor={
                              step === "finalAnswer" ? "sky" : "none"
                            }
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Equals sign */}
                <div className="h-16 sm:h-20 flex items-center text-3xl sm:text-4xl font-black text-slate-400">
                  =
                </div>

                {/* Top equation final answer box */}
                <div className="h-16 sm:h-20 flex items-center">
                  <CircleSlot
                    size="lg"
                    value={
                      !helperOn
                        ? finalAnswerValue
                        : isComplete
                          ? problem.answer
                          : null
                    }
                    active={!helperOn && step === "finalAnswer"}
                    solved={isComplete}
                    shaking={!helperOn && shaking && step === "finalAnswer"}
                    highlightColor={isComplete ? "emerald" : "none"}
                  />
                </div>
              </div>

              {/* Guided Step 2 & 3: Make 10 Animation + Final Sum */}
              <AnimatePresence>
                {helperOn && splitRightSolved && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                    className="w-full rounded-2xl bg-emerald-50/90 border-2 border-emerald-200 p-3.5 sm:p-4 flex flex-col items-center gap-3"
                  >
                    {/* Make 10 badge */}
                    <div className="flex flex-wrap items-center justify-center gap-2 text-base sm:text-lg font-black text-emerald-800">
                      <span className="px-2.5 py-0.5 rounded-lg bg-white border border-emerald-300">
                        {problem.a} + {problem.neededToMake10}
                      </span>
                      <span>→</span>
                      <motion.span
                        initial={{ scale: 0.5, rotate: -6 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 450, damping: 16 }}
                        className="px-3 py-0.5 rounded-full bg-emerald-500 text-white shadow-sm"
                      >
                        10 ✨
                      </motion.span>
                      <span className="text-xs sm:text-sm font-bold text-emerald-600">
                        {t.makeTenBadge}
                      </span>
                    </div>

                    {/* 10 + remainder = ? */}
                    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
                      <span className="px-3.5 py-2 rounded-2xl bg-emerald-500 text-white text-2xl sm:text-3xl font-black shadow-sm">
                        10
                      </span>
                      <span className="text-2xl sm:text-3xl font-black text-emerald-500">
                        +
                      </span>
                      <span className="px-3.5 py-2 rounded-2xl bg-sky-100 border-2 border-sky-300 text-sky-800 text-2xl sm:text-3xl font-black">
                        {problem.remainder}
                      </span>
                      <span className="text-2xl sm:text-3xl font-black text-slate-400">
                        =
                      </span>
                      <CircleSlot
                        size="lg"
                        value={finalAnswerValue}
                        active={step === "finalAnswer"}
                        solved={isComplete}
                        shaking={shaking && step === "finalAnswer"}
                        highlightColor={isComplete ? "emerald" : "none"}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            /* ================= SUBTRACTION (GENKAHO) DIAGRAM ================= */
            <>
              <div className="flex items-start justify-center gap-2 sm:gap-4">
                {/* Number A + Cherry Split Column */}
                <div className="flex flex-col items-center w-[136px] sm:w-[164px]">
                  <div className="h-16 sm:h-20 min-w-[4.5rem] sm:min-w-[5.25rem] px-3 rounded-2xl bg-rose-50 border-[3px] border-rose-200 text-slate-800 flex items-center justify-center text-4xl sm:text-5xl font-black">
                    {problem.a}
                  </div>

                  {/* Sakuranbo cherry stems & two circles (10 and ones) */}
                  <AnimatePresence>
                    {helperOn && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="w-full flex flex-col items-center overflow-visible"
                      >
                        <CherryStemsSVG
                          active={step === "splitLeft" || step === "splitRight"}
                        />
                        <div className="flex items-center justify-between w-full px-1">
                          <CircleSlot
                            value={splitLeftValue}
                            active={step === "splitLeft"}
                            solved={splitLeftSolved}
                            shaking={shaking && step === "splitLeft"}
                            highlightColor={
                              highlightSubTenMinusB ? "sky" : "none"
                            }
                          />
                          <CircleSlot
                            value={splitRightValue}
                            active={step === "splitRight"}
                            solved={splitRightSolved}
                            shaking={shaking && step === "splitRight"}
                            highlightColor={
                              highlightSubAddOnes ? "amber" : "none"
                            }
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Minus sign */}
                <div className="h-16 sm:h-20 flex items-center text-3xl sm:text-4xl font-black text-sky-400">
                  −
                </div>

                {/* Number B */}
                <motion.div
                  animate={
                    highlightSubTenMinusB
                      ? { scale: [1, 1.08, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.45 }}
                  className={`h-16 sm:h-20 w-16 sm:w-20 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl font-black border-[3px] transition-colors ${
                    highlightSubTenMinusB
                      ? "bg-sky-100 border-sky-400 text-sky-800 ring-4 ring-sky-200/70"
                      : "bg-sky-50 border-sky-200 text-slate-800"
                  }`}
                >
                  {problem.b}
                </motion.div>

                {/* Equals sign */}
                <div className="h-16 sm:h-20 flex items-center text-3xl sm:text-4xl font-black text-slate-400">
                  =
                </div>

                {/* Top equation final answer box */}
                <div className="h-16 sm:h-20 flex items-center">
                  <CircleSlot
                    size="lg"
                    value={
                      !helperOn
                        ? finalAnswerValue
                        : isComplete
                          ? problem.answer
                          : null
                    }
                    active={!helperOn && step === "finalAnswer"}
                    solved={isComplete}
                    shaking={!helperOn && shaking && step === "finalAnswer"}
                    highlightColor={isComplete ? "emerald" : "none"}
                  />
                </div>
              </div>

              {/* Guided Step 2: Subtract from 10 (10 - B = ?) */}
              <AnimatePresence>
                {helperOn && splitRightSolved && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                    className="w-full space-y-3"
                  >
                    <div
                      className={`rounded-2xl border-2 p-3 sm:p-3.5 flex items-center justify-center gap-2.5 sm:gap-3.5 transition-colors ${
                        step === "intermediate"
                          ? "bg-sky-50/90 border-sky-300"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <span className="px-3 py-1.5 rounded-xl bg-sky-500 text-white text-2xl sm:text-3xl font-black">
                        10
                      </span>
                      <span className="text-2xl sm:text-3xl font-black text-sky-500">
                        −
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-sky-100 border-2 border-sky-300 text-sky-800 text-2xl sm:text-3xl font-black">
                        {problem.b}
                      </span>
                      <span className="text-2xl sm:text-3xl font-black text-slate-400">
                        =
                      </span>
                      <CircleSlot
                        value={intermediateValue}
                        active={step === "intermediate"}
                        solved={intermediateSolved}
                        shaking={shaking && step === "intermediate"}
                        highlightColor={highlightSubAddOnes ? "amber" : "none"}
                      />
                    </div>

                    {/* Guided Step 3: Add Remainder (intermediate + ones = ?) */}
                    <AnimatePresence>
                      {intermediateSolved && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{
                            type: "spring",
                            stiffness: 360,
                            damping: 24,
                          }}
                          className="rounded-2xl bg-amber-50/90 border-2 border-amber-300 p-3 sm:p-3.5 flex items-center justify-center gap-2.5 sm:gap-3.5"
                        >
                          <span className="px-3 py-1.5 rounded-xl bg-amber-400 text-white text-2xl sm:text-3xl font-black shadow-sm">
                            {problem.tenMinusB}
                          </span>
                          <span className="text-2xl sm:text-3xl font-black text-amber-500">
                            +
                          </span>
                          <span className="px-3 py-1.5 rounded-xl bg-amber-100 border-2 border-amber-300 text-amber-800 text-2xl sm:text-3xl font-black">
                            {problem.ones}
                          </span>
                          <span className="text-2xl sm:text-3xl font-black text-slate-400">
                            =
                          </span>
                          <CircleSlot
                            size="lg"
                            value={finalAnswerValue}
                            active={step === "finalAnswer"}
                            solved={isComplete}
                            shaking={shaking && step === "finalAnswer"}
                            highlightColor={isComplete ? "emerald" : "none"}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.div>

        {/* Bottom area: Next Problem CTA when complete, or On-Screen Kid Numpad */}
        <AnimatePresence mode="wait">
          {isComplete ? (
            <motion.div
              key="next-cta"
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
              className="py-2 flex flex-col items-center gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleNext}
                className="w-full max-w-sm py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white text-xl sm:text-2xl font-black shadow-lg border-b-4 border-emerald-600 flex items-center justify-center gap-2"
              >
                <span>{t.nextProblem}</span>
                <span>→</span>
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="numpad"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <KidNumpad
                onDigit={handleDigit}
                onBackspace={handleBackspace}
                onClear={handleClear}
                clearLabel={t.clear}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
