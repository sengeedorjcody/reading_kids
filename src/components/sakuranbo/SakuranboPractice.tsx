"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  DEFAULT_ADDITION_PROBLEM,
  DEFAULT_SUBTRACTION_PROBLEM,
  DEFAULT_TEN_BOND_PROBLEM,
  SAKURANBO_STRINGS,
  createAdditionProblem,
  createSubtractionProblem,
  generateProblem,
  generateTenBondProblem,
  getExpectedValueForStep,
  getNextStep,
  type SakuranboLocale,
  type SakuranboMode,
  type SakuranboProblem,
  type SakuranboStep,
  type TenBondProblem,
} from "@/lib/sakuranbo";
import TenFrameHint from "./TenFrameHint";
import SubtractionPictures from "./SubtractionPictures";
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
  const [showTenBranch, setShowTenBranch] = useState<boolean>(true);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showPictures, setShowPictures] = useState<boolean>(true);

  // 10-ийн сакуранбо (Make-10 bonds) mode
  const [isTenBondsMode, setIsTenBondsMode] = useState<boolean>(false);
  const [tenBond, setTenBond] = useState<TenBondProblem>(
    DEFAULT_TEN_BOND_PROBLEM
  );
  const [tenBondSolved, setTenBondSolved] = useState<boolean>(false);

  // Numberblocks-style inline custom problem mode
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [customPhase, setCustomPhase] = useState<"editing" | "solving">(
    "editing"
  );
  const [customOp, setCustomOp] = useState<SakuranboMode>("addition");
  const [customA, setCustomA] = useState<string>("");
  const [customB, setCustomB] = useState<string>("");
  const [customActiveSlot, setCustomActiveSlot] = useState<"a" | "b">("a");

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
  const isEditingCustom = isCustomMode && customPhase === "editing";

  // Picture-first subtraction: only while the loose ones still fit on screen
  const canShowPictures =
    helperOn &&
    problem.mode === "subtraction" &&
    problem.canSplit &&
    problem.a <= 19;
  const pictureMode = canShowPictures && showPictures;

  // Picture mode has no "type 10" step; the diagram mode has no "take" step
  useEffect(() => {
    if (pictureMode && step === "splitLeft") setStep("splitRight");
    if (!pictureMode && step === "take") setStep("intermediate");
  }, [pictureMode, step]);

  const handleTakenAll = useCallback(() => setStep("intermediate"), []);

  const handleTogglePictures = () => {
    const next = !showPictures;
    setShowPictures(next);
    setInputBuffer("");
    // Diagram mode starts from its own first step
    if (!next && step === "splitRight") setStep("splitLeft");
    try {
      localStorage.setItem("sakuranbo_pictures", next ? "1" : "0");
    } catch {
      // ignore
    }
  };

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
      const savedTenBranch = localStorage.getItem("sakuranbo_ten_branch");
      if (savedTenBranch === "0" || savedTenBranch === "1") {
        setShowTenBranch(savedTenBranch === "1");
      }
      if (localStorage.getItem("sakuranbo_pictures") === "0") {
        setShowPictures(false);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleToggleTenBranch = () => {
    setShowTenBranch((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("sakuranbo_ten_branch", next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  };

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
    const wasOther = isCustomMode || isTenBondsMode;
    setIsCustomMode(false);
    setIsTenBondsMode(false);
    if (nextMode === mode && !wasOther) return;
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

  const handleEnterTenBondsMode = () => {
    clearShakeTimer();
    setIsCustomMode(false);
    setIsTenBondsMode(true);
    setTenBond(DEFAULT_TEN_BOND_PROBLEM);
    setTenBondSolved(false);
    setProblemKey((k) => k + 1);
    setInputBuffer("");
    setShaking(false);
  };

  const handleEnterCustomMode = () => {
    clearShakeTimer();
    setIsTenBondsMode(false);
    setIsCustomMode(true);
    setCustomPhase("editing");
    setCustomOp(mode);
    setCustomA("");
    setCustomB("");
    setCustomActiveSlot("a");
    setInputBuffer("");
    setShaking(false);
  };

  const handleToggleCustomOp = () => {
    setCustomOp((prev) => (prev === "addition" ? "subtraction" : "addition"));
  };

  const handleResetCustom = () => {
    setCustomA("");
    setCustomB("");
    setCustomActiveSlot("a");
  };

  // Validate custom inputs (no upper/lower restriction; only prevent negative subtraction)
  const parsedA = customA !== "" ? Number(customA) : null;
  const parsedB = customB !== "" ? Number(customB) : null;
  const isCustomBothFilled = parsedA !== null && parsedB !== null;
  const isCustomValid =
    parsedA !== null &&
    parsedB !== null &&
    (customOp === "addition" ? true : parsedA >= parsedB);

  const handleStartCustomSolve = useCallback(() => {
    if (!isCustomValid || parsedA === null || parsedB === null) return;
    clearShakeTimer();
    const customProblem =
      customOp === "addition"
        ? createAdditionProblem(parsedA, parsedB)
        : createSubtractionProblem(parsedA, parsedB);
    setMode(customOp);
    setProblem(customProblem);
    setProblemKey((k) => k + 1);
    setStep(helperOn && customProblem.canSplit ? "splitLeft" : "finalAnswer");
    setInputBuffer("");
    setShaking(false);
    setCustomPhase("solving");
  }, [isCustomValid, parsedA, parsedB, customOp, helperOn, clearShakeTimer]);

  const handleToggleHelper = () => {
    const nextHelper = !helperOn;
    setHelperOn(nextHelper);
    clearShakeTimer();
    setInputBuffer("");
    setShaking(false);
    if (!isEditingCustom && step !== "complete") {
      setStep(nextHelper && problem.canSplit ? "splitLeft" : "finalAnswer");
    }
  };

  const handleNext = useCallback(() => {
    if (isTenBondsMode) {
      clearShakeTimer();
      setTenBond((prev) => generateTenBondProblem(prev));
      setTenBondSolved(false);
      setProblemKey((k) => k + 1);
      setInputBuffer("");
      setShaking(false);
      return;
    }
    if (isCustomMode) {
      // Return to empty ? ± ? = ? custom builder
      clearShakeTimer();
      setCustomPhase("editing");
      setCustomA("");
      setCustomB("");
      setCustomActiveSlot("a");
      setInputBuffer("");
      setShaking(false);
      return;
    }
    startNewProblem(mode, helperOn, problem);
  }, [
    isTenBondsMode,
    isCustomMode,
    clearShakeTimer,
    mode,
    helperOn,
    problem,
    startNewProblem,
  ]);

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
      // Inline Custom Problem Editing using the existing numpad (up to 2 digits, manual slot switch)
      if (isEditingCustom) {
        const dStr = String(digit);
        const appendDigit = (prev: string) => {
          if (prev === "" || prev === "0") return dStr;
          if (prev.length >= 2) return prev;
          return prev + dStr;
        };
        if (customActiveSlot === "a") {
          setCustomA(appendDigit);
        } else {
          setCustomB(appendDigit);
        }
        return;
      }

      // 10-ийн сакуранбо (Make-10 bonds) input handling
      if (isTenBondsMode) {
        if (tenBondSolved) return;
        if (shaking) {
          clearShakeTimer();
          setShaking(false);
        }
        if (digit === tenBond.answer) {
          setInputBuffer("");
          setTenBondSolved(true);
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
        } else {
          triggerGentleError(String(digit));
        }
        return;
      }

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
        const nextStep =
          pictureMode && step === "splitRight"
            ? "take"
            : getNextStep(problem, step, helperOn);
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
    [
      isEditingCustom,
      customActiveSlot,
      isTenBondsMode,
      tenBondSolved,
      tenBond,
      step,
      problem,
      shaking,
      inputBuffer,
      clearShakeTimer,
      helperOn,
      pictureMode,
      triggerGentleError,
    ]
  );

  const handleBackspace = useCallback(() => {
    if (isEditingCustom) {
      if (customActiveSlot === "a") {
        setCustomA((prev) => prev.slice(0, -1));
      } else {
        setCustomB((prev) => prev.slice(0, -1));
      }
      return;
    }
    if (step === "complete") return;
    clearShakeTimer();
    setShaking(false);
    setInputBuffer((prev) => prev.slice(0, -1));
  }, [isEditingCustom, customActiveSlot, step, clearShakeTimer]);

  const handleClear = useCallback(() => {
    if (isEditingCustom) {
      if (customActiveSlot === "a") setCustomA("");
      else setCustomB("");
      return;
    }
    if (step === "complete") return;
    clearShakeTimer();
    setShaking(false);
    setInputBuffer("");
  }, [isEditingCustom, customActiveSlot, step, clearShakeTimer]);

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
      } else if (e.key === "Enter" && isEditingCustom && isCustomValid) {
        e.preventDefault();
        handleStartCustomSolve();
      } else if (
        (e.key === "Enter" || e.key === " ") &&
        !isEditingCustom &&
        (isTenBondsMode ? tenBondSolved : step === "complete")
      ) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    handleDigit,
    handleBackspace,
    handleClear,
    handleStartCustomSolve,
    handleNext,
    isEditingCustom,
    isCustomValid,
    isTenBondsMode,
    tenBondSolved,
    step,
  ]);

  // Derived visibility flags for guided steps
  const useGuidedSplit = helperOn && problem.canSplit;
  const canShowTenFrame = isTenBondsMode
    ? true
    : problem.mode === "addition"
      ? problem.a < 10 && problem.b < 10 && problem.answer <= 20 && problem.canSplit
      : problem.a >= 11 && problem.a <= 20 && problem.b < 10 && problem.canSplit;

  const splitLeftSolved =
    useGuidedSplit &&
    (step === "splitRight" ||
      step === "take" ||
      step === "intermediate" ||
      step === "finalAnswer" ||
      step === "complete");
  const splitRightSolved =
    useGuidedSplit &&
    (step === "take" ||
      step === "intermediate" ||
      step === "finalAnswer" ||
      step === "complete");
  const intermediateSolved =
    useGuidedSplit &&
    problem.mode === "subtraction" &&
    (step === "finalAnswer" || step === "complete");
  const isComplete = isTenBondsMode
    ? tenBondSolved
    : !isEditingCustom && step === "complete";

  // Helper instruction prompt for the active step
  const getStepPrompt = (): string => {
    if (isTenBondsMode) {
      if (tenBondSolved) {
        return t.celebrations[celebrationIndex % t.celebrations.length];
      }
      const known =
        tenBond.missingSide === "left" ? tenBond.right : tenBond.left;
      return t.tenBondsPrompt(known);
    }

    if (isEditingCustom) {
      if (isCustomBothFilled && !isCustomValid) {
        return t.customInvalidSub;
      }
      return t.customPromptEmpty;
    }

    if (isComplete) return t.celebrations[celebrationIndex % t.celebrations.length];
    if (!useGuidedSplit) return t.mentalPrompt;

    if (problem.mode === "addition") {
      if (step === "splitLeft")
        return t.steps.addSplitLeft(problem.a, problem.b, problem.targetTen);
      if (step === "splitRight")
        return t.steps.addSplitRight(problem.b, problem.neededToMake10);
      return t.steps.addFinal(problem.targetTen, problem.remainder);
    } else {
      if (step === "splitLeft") return t.steps.subSplitLeft(problem.a);
      if (step === "splitRight") return t.steps.subSplitRight(problem.a);
      if (step === "take") return t.picturesTake(problem.b);
      if (step === "intermediate")
        return pictureMode
          ? t.picturesCount(problem.b)
          : t.steps.subIntermediate(problem.b);
      if (pictureMode)
        return t.picturesJoin(problem.tenMinusB, problem.ones);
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
    useGuidedSplit &&
    problem.mode === "addition" &&
    (step === "finalAnswer" || step === "complete");
  const highlightSubTenMinusB =
    useGuidedSplit && problem.mode === "subtraction" && step === "intermediate";
  const highlightSubAddOnes =
    useGuidedSplit &&
    problem.mode === "subtraction" &&
    (step === "finalAnswer" || step === "complete");

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Main pastel card */}
      <div className="relative rounded-[1.75rem] bg-[#fffaf5] text-slate-800 shadow-2xl border-4 border-rose-200/80 overflow-hidden p-3.5 sm:p-5 space-y-3">
        {/* Confetti overlay on completion */}
        <AnimatePresence>
          {isComplete && <ConfettiBurst key={`confetti-${problemKey}`} />}
        </AnimatePresence>

        {/* Compact Top Header: Home + Title + Score Badges + Language */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-rose-50 text-slate-600 text-xs sm:text-sm font-extrabold border-2 border-rose-200/80 shadow-sm transition-colors"
            >
              <span>←</span>
              <span>{t.homeLabel}</span>
            </Link>
            <span className="text-2xl sm:text-3xl" aria-hidden="true">
              🍒
            </span>
            <div>
              <h1 className="text-base sm:text-xl font-black text-rose-600 leading-tight">
                {t.title}
              </h1>
              <p className="hidden sm:block text-xs font-semibold text-slate-500">
                {t.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Star & Streak badges */}
            <motion.div
              key={`stars-${stars}`}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 border-2 border-amber-200 text-amber-800 font-black text-xs sm:text-sm"
            >
              <span>⭐</span>
              <span>{stars}</span>
            </motion.div>
            <motion.div
              key={`streak-${streak}`}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-100 border-2 border-orange-200 text-orange-700 font-black text-xs sm:text-sm"
            >
              <span>🔥</span>
              <span>{streak}</span>
            </motion.div>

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

        {/* Unified Controls Row: Mode Tabs (Addition / Subtraction / Custom) + Helper + Hint */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50/70 rounded-2xl px-3 py-2 border border-rose-100">
          {/* Mode Tabs */}
          <div className="flex flex-wrap rounded-xl bg-white p-0.5 gap-1 border border-rose-100">
            <button
              type="button"
              onClick={handleEnterTenBondsMode}
              className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all flex items-center gap-1 ${
                isTenBondsMode
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-emerald-700 hover:bg-emerald-50"
              }`}
            >
              <span>🍒</span>
              <span>{t.tenBondsTab}</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("addition")}
              className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all ${
                !isCustomMode && !isTenBondsMode && mode === "addition"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-slate-600 hover:bg-rose-50"
              }`}
            >
              {t.additionTab}
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("subtraction")}
              className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all ${
                !isCustomMode && !isTenBondsMode && mode === "subtraction"
                  ? "bg-sky-500 text-white shadow-sm"
                  : "text-slate-600 hover:bg-sky-50"
              }`}
            >
              {t.subtractionTab}
            </button>
            <button
              type="button"
              onClick={handleEnterCustomMode}
              className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all flex items-center gap-1 ${
                isCustomMode
                  ? "bg-violet-500 text-white shadow-sm"
                  : "text-violet-700 hover:bg-violet-50"
              }`}
            >
              <span>✏️</span>
              <span>{t.customBtn}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Sakuranbo Helper Toggle (hidden in 10-Bonds since cherries are always shown) */}
            {!isTenBondsMode && (
              <button
                type="button"
                onClick={handleToggleHelper}
                className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 bg-white px-2.5 py-1 rounded-xl border border-rose-100"
                aria-pressed={helperOn}
              >
                <span>🍒 {t.helperLabel}</span>
                <span
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    helperOn ? "bg-emerald-400" : "bg-slate-300"
                  }`}
                >
                  <motion.span
                    layout
                    transition={{ type: "spring", stiffness: 500, damping: 32 }}
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm ${
                      helperOn ? "translate-x-6" : "translate-x-1"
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
            )}

            {/* 10-Bridge (2 branches to 10 on first number) Toggle */}
            {!isTenBondsMode && helperOn && !pictureMode && (
              <button
                type="button"
                onClick={handleToggleTenBranch}
                className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 bg-white px-2.5 py-1 rounded-xl border border-emerald-200"
                aria-pressed={showTenBranch}
              >
                <span>🔟 {t.tenBranchLabel}</span>
                <span
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    showTenBranch ? "bg-emerald-400" : "bg-slate-300"
                  }`}
                >
                  <motion.span
                    layout
                    transition={{ type: "spring", stiffness: 500, damping: 32 }}
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm ${
                      showTenBranch ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </span>
              </button>
            )}

            {/* Pictures vs cherry diagram (subtraction only) */}
            {!isEditingCustom && !isTenBondsMode && canShowPictures && (
              <button
                type="button"
                onClick={handleTogglePictures}
                aria-pressed={showPictures}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-colors flex items-center gap-1.5 ${
                  showPictures
                    ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                    : "bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                }`}
              >
                <span>🖼️</span>
                <span>
                  {t.picturesLabel}: {showPictures ? t.helperOn : t.helperOff}
                </span>
              </button>
            )}

            {/* 10-Frame Hint Toggle (only when problem fits within 20) */}
            {!isEditingCustom && canShowTenFrame && !pictureMode && (
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-colors flex items-center gap-1.5 ${
                  showHint
                    ? "bg-amber-200 border-amber-300 text-amber-900"
                    : "bg-white border-amber-200 text-amber-700 hover:bg-amber-50"
                }`}
              >
                <span>💡</span>
                <span>{showHint ? t.hintHide : t.hintShow}</span>
              </button>
            )}
          </div>
        </div>

        {/* Main 2-Column Workspace: Left = Prompt + Board + Hint, Right = Numpad (side-by-side on iPad/Desktop!) */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_272px] lg:grid-cols-[1fr_304px] gap-4 items-start">
          {/* LEFT COLUMN: Prompt + Board + Optional 10-Frame Hint */}
          <div className="min-w-0 space-y-3">
            {/* Active Step Prompt Pill */}
            <motion.div
              key={`${problemKey}-${step}-${helperOn}-${isEditingCustom}-${isCustomValid}`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-center py-2 px-4 rounded-2xl font-extrabold text-sm sm:text-base transition-colors ${
                isComplete
                  ? "bg-emerald-100 text-emerald-700 border-2 border-emerald-300"
                  : isEditingCustom && isCustomBothFilled && !isCustomValid
                    ? "bg-amber-100 text-amber-800 border-2 border-amber-300"
                    : isEditingCustom
                      ? "bg-violet-50 text-violet-800 border-2 border-violet-200"
                      : "bg-sky-50 text-sky-800 border-2 border-sky-200/80"
              }`}
            >
              {getStepPrompt()}
            </motion.div>

            {/* Main Interactive Board */}
            <motion.div
              key={`board-${problemKey}-${isEditingCustom}-${isTenBondsMode}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.22 }}
              className="rounded-3xl bg-white border-2 border-rose-100 shadow-inner p-4 sm:p-6 flex flex-col items-center justify-center gap-5 min-h-[240px] sm:min-h-[268px]"
            >
              {isTenBondsMode ? (
                /* ================= 10-ИЙН САКУРАНБО (MAKE-10 BONDS) ================= */
                <div className="flex flex-col items-center gap-4 w-full">
                  <div className="flex flex-col items-center w-[200px] sm:w-[232px]">
                    {/* Big 10 target node */}
                    <motion.div
                      animate={
                        tenBondSolved ? { scale: [1, 1.1, 1] } : { scale: 1 }
                      }
                      transition={{ duration: 0.45 }}
                      className={`h-20 sm:h-24 w-24 sm:w-28 rounded-3xl flex items-center justify-center text-5xl sm:text-6xl font-black border-[3px] shadow-sm transition-colors ${
                        tenBondSolved
                          ? "bg-emerald-500 border-emerald-600 text-white ring-4 ring-emerald-200"
                          : "bg-emerald-100 border-emerald-300 text-emerald-800"
                      }`}
                    >
                      10
                    </motion.div>

                    {/* Cherry stems */}
                    <CherryStemsSVG active={!tenBondSolved} />

                    {/* Two big cherry circles */}
                    <div className="flex items-center justify-between w-full px-2">
                      {tenBond.missingSide === "left" ? (
                        <CircleSlot
                          size="lg"
                          value={
                            tenBondSolved ? tenBond.left : inputBuffer || null
                          }
                          active={!tenBondSolved}
                          solved={tenBondSolved}
                          shaking={shaking}
                          highlightColor={tenBondSolved ? "emerald" : "none"}
                        />
                      ) : (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-rose-100 border-[3px] border-rose-300 text-rose-700 text-3xl sm:text-4xl font-black flex items-center justify-center shadow-sm select-none">
                          {tenBond.left}
                        </div>
                      )}

                      {tenBond.missingSide === "right" ? (
                        <CircleSlot
                          size="lg"
                          value={
                            tenBondSolved ? tenBond.right : inputBuffer || null
                          }
                          active={!tenBondSolved}
                          solved={tenBondSolved}
                          shaking={shaking}
                          highlightColor={tenBondSolved ? "emerald" : "none"}
                        />
                      ) : (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-sky-100 border-[3px] border-sky-300 text-sky-700 text-3xl sm:text-4xl font-black flex items-center justify-center shadow-sm select-none">
                          {tenBond.right}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Celebration equation badge when solved */}
                  <AnimatePresence>
                    {tenBondSolved && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 20,
                        }}
                        className="px-5 py-2 rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-emerald-700 text-xl sm:text-2xl font-black flex items-center gap-2"
                      >
                        <span>
                          {tenBond.left} + {tenBond.right} = 10 ✨
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : isEditingCustom ? (
                /* ================= NUMBERBLOCKS-STYLE INLINE CUSTOM BUILDER ================= */
                <div className="flex flex-col items-center gap-5 w-full">
                  <div className="flex items-center justify-center gap-2.5 sm:gap-4 flex-wrap">
                    {/* Editable Slot A */}
                    <button
                      type="button"
                      onClick={() => setCustomActiveSlot("a")}
                      className={`h-20 sm:h-24 min-w-[4.75rem] sm:min-w-[5.5rem] px-3 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl font-black transition-all select-none ${
                        customActiveSlot === "a"
                          ? "bg-violet-100/90 border-[3px] border-dashed border-violet-500 text-violet-700 ring-4 ring-violet-200/70 scale-[1.03]"
                          : "bg-rose-50/70 border-[3px] border-dashed border-slate-300 text-slate-700 hover:border-violet-300"
                      }`}
                    >
                      {customA || (
                        <span
                          className={
                            customActiveSlot === "a"
                              ? "text-violet-400"
                              : "text-slate-300"
                          }
                        >
                          ?
                        </span>
                      )}
                    </button>

                    {/* Tappable + / − Operator Toggle */}
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      onClick={handleToggleCustomOp}
                      title={t.customToggleOpHint}
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-3xl sm:text-4xl font-black border-[3px] shadow-sm transition-colors ${
                        customOp === "addition"
                          ? "bg-rose-100 border-rose-300 text-rose-600 hover:bg-rose-200/80"
                          : "bg-sky-100 border-sky-300 text-sky-600 hover:bg-sky-200/80"
                      }`}
                    >
                      {customOp === "addition" ? "+" : "−"}
                    </motion.button>

                    {/* Editable Slot B */}
                    <button
                      type="button"
                      onClick={() => setCustomActiveSlot("b")}
                      className={`h-20 sm:h-24 min-w-[4.75rem] sm:min-w-[5.5rem] px-3 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl font-black transition-all select-none ${
                        customActiveSlot === "b"
                          ? "bg-violet-100/90 border-[3px] border-dashed border-violet-500 text-violet-700 ring-4 ring-violet-200/70 scale-[1.03]"
                          : "bg-sky-50/70 border-[3px] border-dashed border-slate-300 text-slate-700 hover:border-violet-300"
                      }`}
                    >
                      {customB || (
                        <span
                          className={
                            customActiveSlot === "b"
                              ? "text-violet-400"
                              : "text-slate-300"
                          }
                        >
                          ?
                        </span>
                      )}
                    </button>

                    {/* Equals sign */}
                    <span className="text-3xl sm:text-4xl font-black text-slate-400">
                      =
                    </span>

                    {/* Placeholder Answer Slot */}
                    <div className="h-20 sm:h-24 w-20 sm:w-24 rounded-2xl bg-slate-50 border-[3px] border-dashed border-slate-200 flex items-center justify-center text-4xl sm:text-5xl font-black text-slate-300 select-none">
                      ?
                    </div>

                    {/* Quick Reset Trash Icon (like Numberblocks) */}
                    <button
                      type="button"
                      onClick={handleResetCustom}
                      aria-label={t.clear}
                      className="w-11 h-11 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 flex items-center justify-center text-xl transition-colors"
                    >
                      🗑️
                    </button>
                  </div>

                  {/* Start Solving Button once valid */}
                  <div className="min-h-[52px] flex items-center justify-center">
                    <AnimatePresence>
                      {isCustomValid ? (
                        <motion.button
                          key="start-custom-btn"
                          type="button"
                          initial={{ opacity: 0, scale: 0.88, y: 6 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={handleStartCustomSolve}
                          className="px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white text-lg sm:text-xl font-black shadow-md border-b-4 border-emerald-600"
                        >
                          {t.customStart}
                        </motion.button>
                      ) : (
                        <span className="text-xs sm:text-sm font-bold text-slate-400">
                          {t.customToggleOpHint}
                        </span>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : problem.mode === "addition" ? (
                /* ================= ADDITION DIAGRAM ================= */
                <>
                  <div className="flex items-start justify-center gap-2 sm:gap-4">
                    {/* A + B wrapper (holds the 2-branch 10-bridge SVG overlay when showTenBranch is ON) */}
                    <div
                      className={`relative flex items-start ${
                        useGuidedSplit && showTenBranch ? "" : "gap-2 sm:gap-4"
                      }`}
                    >
                      {/* Two branches connecting A and left cherry circle to (10) */}
                      {useGuidedSplit && showTenBranch && (
                        <svg
                          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
                          aria-hidden="true"
                        >
                          {/* Branch 1: bottom of A (e.g. 8) down-left to (10) */}
                          <line
                            x1="16.5%"
                            y1="42%"
                            x2="13%"
                            y2="67%"
                            stroke={splitLeftSolved ? "#10b981" : "#6ee7b7"}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray={splitLeftSolved ? undefined : "6 5"}
                          />
                          {/* Branch 2: right edge of (10) across to left edge of first cherry (e.g. 2) */}
                          <line
                            x1="21.5%"
                            y1="82%"
                            x2="46%"
                            y2="82%"
                            stroke={splitLeftSolved ? "#10b981" : "#6ee7b7"}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray={splitLeftSolved ? undefined : "6 5"}
                          />
                        </svg>
                      )}

                      {/* Column A (+ bottom-left (10) circle when showTenBranch is ON) */}
                      <div
                        className={`flex flex-col items-center ${
                          useGuidedSplit && showTenBranch
                            ? "w-[84px] sm:w-[96px]"
                            : ""
                        }`}
                      >
                        <motion.div
                          animate={
                            highlightMake10
                              ? { scale: [1, 1.08, 1] }
                              : { scale: 1 }
                          }
                          transition={{ duration: 0.45 }}
                          className={`h-16 sm:h-20 min-w-[4rem] sm:min-w-[5rem] px-2.5 flex items-center justify-center text-4xl sm:text-5xl font-black border-[3px] transition-colors ${
                            useGuidedSplit && showTenBranch
                              ? "rounded-full"
                              : "rounded-2xl"
                          } ${
                            highlightMake10
                              ? "bg-emerald-100 border-emerald-400 text-emerald-700 ring-4 ring-emerald-200/70"
                              : "bg-rose-50 border-rose-300 text-slate-800"
                          }`}
                        >
                          {problem.a}
                        </motion.div>

                        {/* (10) / targetTen circle aligned with the cherry row */}
                        {useGuidedSplit && showTenBranch && (
                          <>
                            <div className="h-10 sm:h-12" aria-hidden="true" />
                            <motion.div
                              key={`ten-node-${problemKey}-${splitLeftSolved}`}
                              animate={
                                splitLeftSolved
                                  ? { scale: [0.88, 1.12, 1] }
                                  : { scale: 1 }
                              }
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 18,
                              }}
                              className={`self-start w-14 h-14 sm:w-16 sm:h-16 rounded-full border-[3px] font-black text-2xl sm:text-3xl flex items-center justify-center select-none shadow-sm transition-colors ${
                                splitLeftSolved
                                  ? "bg-emerald-500 border-emerald-600 text-white ring-4 ring-emerald-200/80"
                                  : "bg-emerald-50 border-dashed border-emerald-400 text-emerald-600"
                              }`}
                            >
                              {problem.targetTen}
                            </motion.div>
                          </>
                        )}
                      </div>

                      {/* Plus sign */}
                      <div
                        className={`h-16 sm:h-20 flex items-center justify-center text-3xl sm:text-4xl font-black text-rose-400 ${
                          useGuidedSplit && showTenBranch
                            ? "w-7 sm:w-9"
                            : ""
                        }`}
                      >
                        +
                      </div>

                      {/* Number B + Cherry Split Column */}
                      <div
                        className={`flex flex-col items-center ${
                          useGuidedSplit ? "w-[136px] sm:w-[164px]" : ""
                        }`}
                      >
                        <div className="h-16 sm:h-20 min-w-[4.25rem] sm:min-w-[5rem] px-2.5 rounded-2xl bg-sky-50 border-[3px] border-sky-200 text-slate-800 flex items-center justify-center text-4xl sm:text-5xl font-black">
                          {problem.b}
                        </div>

                        {/* Sakuranbo cherry stems & two circles */}
                        <AnimatePresence>
                          {useGuidedSplit && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="w-full flex flex-col items-center overflow-visible"
                            >
                              <CherryStemsSVG
                                active={
                                  step === "splitLeft" || step === "splitRight"
                                }
                              />
                              <div className="flex items-center justify-between w-full px-1">
                                <CircleSlot
                                  value={splitLeftValue}
                                  active={step === "splitLeft"}
                                  solved={splitLeftSolved}
                                  shaking={shaking && step === "splitLeft"}
                                  highlightColor={
                                    highlightMake10 ? "emerald" : "none"
                                  }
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
                          !useGuidedSplit
                            ? finalAnswerValue
                            : isComplete
                              ? problem.answer
                              : null
                        }
                        active={!useGuidedSplit && step === "finalAnswer"}
                        solved={isComplete}
                        shaking={
                          !useGuidedSplit && shaking && step === "finalAnswer"
                        }
                        highlightColor={isComplete ? "emerald" : "none"}
                      />
                    </div>
                  </div>

                  {/* Guided Step 2 & 3: Make 10/20/30 Animation + Final Sum */}
                  <AnimatePresence>
                    {useGuidedSplit && splitRightSolved && (
                      <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 24,
                        }}
                        className="w-full rounded-2xl bg-emerald-50/90 border-2 border-emerald-200 p-3 sm:p-4 flex flex-col items-center gap-2.5"
                      >
                        {/* Make Ten badge */}
                        <div className="flex flex-wrap items-center justify-center gap-2 text-base sm:text-lg font-black text-emerald-800">
                          <span className="px-2.5 py-0.5 rounded-lg bg-white border border-emerald-300">
                            {problem.a} + {problem.neededToMake10}
                          </span>
                          <span>→</span>
                          <motion.span
                            initial={{ scale: 0.5, rotate: -6 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 450,
                              damping: 16,
                            }}
                            className="px-3 py-0.5 rounded-full bg-emerald-500 text-white shadow-sm"
                          >
                            {problem.targetTen} ✨
                          </motion.span>
                          <span className="text-xs sm:text-sm font-bold text-emerald-600">
                            {t.makeTenBadge(problem.targetTen)}
                          </span>
                        </div>

                        {/* targetTen + remainder = ? */}
                        <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
                          <span className="px-3.5 py-2 rounded-2xl bg-emerald-500 text-white text-2xl sm:text-3xl font-black shadow-sm">
                            {problem.targetTen}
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
              ) : pictureMode && problem.mode === "subtraction" ? (
                /* ================= SUBTRACTION WITH PICTURES ================= */
                <SubtractionPictures
                  problem={problem}
                  step={step}
                  locale={locale}
                  t={t}
                  onTakenAll={handleTakenAll}
                  answerSlot={
                    <CircleSlot
                      size="lg"
                      value={isComplete ? problem.answer : null}
                      active={false}
                      solved={isComplete}
                      shaking={false}
                      highlightColor={isComplete ? "emerald" : "none"}
                    />
                  }
                  intermediateSlot={
                    <CircleSlot
                      value={intermediateValue}
                      active={step === "intermediate"}
                      solved={intermediateSolved}
                      shaking={shaking && step === "intermediate"}
                    />
                  }
                  onesSlot={
                    <CircleSlot
                      value={splitRightValue}
                      active={step === "splitRight"}
                      solved={false}
                      shaking={shaking && step === "splitRight"}
                    />
                  }
                  finalSlot={
                    <CircleSlot
                      value={finalAnswerValue}
                      active={step === "finalAnswer"}
                      solved={isComplete}
                      shaking={shaking && step === "finalAnswer"}
                    />
                  }
                />
              ) : (
                /* ================= SUBTRACTION (GENKAHO) DIAGRAM ================= */
                <>
                  <div
                    className={`flex items-start justify-center gap-2 sm:gap-4 ${
                      useGuidedSplit && showTenBranch ? "mb-5" : ""
                    }`}
                  >
                    {/* A − B wrapper (holds the 2-branch 10 − B SVG overlay when showTenBranch is ON) */}
                    <div
                      className={`relative flex items-start ${
                        useGuidedSplit && showTenBranch ? "" : "gap-2 sm:gap-4"
                      }`}
                    >
                      {/* Two branches connecting (10) and B to the intermediate (10 − B) circle */}
                      {useGuidedSplit && showTenBranch && (
                        <svg
                          viewBox="0 0 296 192"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
                          aria-hidden="true"
                        >
                          {/* Branch 1: bottom of B (e.g. 5) down to top of (10 − B) circle */}
                          <path
                            d="M 248 80 L 248 126"
                            fill="none"
                            stroke={
                              intermediateSolved
                                ? "#0ea5e9"
                                : highlightSubTenMinusB
                                  ? "#38bdf8"
                                  : "#7dd3fc"
                            }
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray={
                              intermediateSolved ? undefined : "6 5"
                            }
                          />
                          {/* Branch 2: bottom of (10) curving cleanly under (ones) to (10 − B) circle */}
                          <path
                            d="M 36 192 Q 130 228 222 184"
                            fill="none"
                            stroke={
                              intermediateSolved
                                ? "#0ea5e9"
                                : highlightSubTenMinusB
                                  ? "#38bdf8"
                                  : "#7dd3fc"
                            }
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray={
                              intermediateSolved ? undefined : "6 5"
                            }
                          />
                        </svg>
                      )}

                      {/* Number A + Cherry Split Column */}
                      <div
                        className={`flex flex-col items-center ${
                          useGuidedSplit ? "w-[136px] sm:w-[164px]" : ""
                        }`}
                      >
                        <div className="h-16 sm:h-20 min-w-[4.25rem] sm:min-w-[5rem] px-2.5 rounded-2xl bg-rose-50 border-[3px] border-rose-200 text-slate-800 flex items-center justify-center text-4xl sm:text-5xl font-black">
                          {problem.a}
                        </div>

                        {/* Sakuranbo cherry stems & two circles (10 and ones) */}
                        <AnimatePresence>
                          {useGuidedSplit && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="w-full flex flex-col items-center overflow-visible"
                            >
                              <CherryStemsSVG
                                active={
                                  step === "splitLeft" || step === "splitRight"
                                }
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
                      <div
                        className={`h-16 sm:h-20 flex items-center justify-center text-3xl sm:text-4xl font-black text-sky-400 ${
                          useGuidedSplit && showTenBranch
                            ? "w-7 sm:w-9"
                            : ""
                        }`}
                      >
                        −
                      </div>

                      {/* Column B (+ bottom (10 − B) circle when showTenBranch is ON) */}
                      <div
                        className={`flex flex-col items-center ${
                          useGuidedSplit && showTenBranch
                            ? "w-[84px] sm:w-[96px]"
                            : ""
                        }`}
                      >
                        <motion.div
                          animate={
                            highlightSubTenMinusB
                              ? { scale: [1, 1.08, 1] }
                              : { scale: 1 }
                          }
                          transition={{ duration: 0.45 }}
                          className={`h-16 sm:h-20 min-w-[4rem] sm:min-w-[5rem] px-2.5 flex items-center justify-center text-4xl sm:text-5xl font-black border-[3px] transition-colors ${
                            useGuidedSplit && showTenBranch
                              ? "rounded-full"
                              : "rounded-2xl"
                          } ${
                            highlightSubTenMinusB
                              ? "bg-sky-100 border-sky-400 text-sky-800 ring-4 ring-sky-200/70"
                              : "bg-sky-50 border-sky-300 text-slate-800"
                          }`}
                        >
                          {problem.b}
                        </motion.div>

                        {/* (10 − B) intermediate result circle aligned with the cherry row */}
                        {useGuidedSplit && showTenBranch && (
                          <>
                            <div className="h-10 sm:h-12" aria-hidden="true" />
                            <motion.div
                              key={`sub-ten-node-${problemKey}-${intermediateSolved}`}
                              animate={
                                intermediateSolved
                                  ? { scale: [0.88, 1.12, 1] }
                                  : { scale: 1 }
                              }
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 18,
                              }}
                              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-[3px] font-black text-2xl sm:text-3xl flex items-center justify-center select-none shadow-sm transition-colors ${
                                intermediateSolved
                                  ? "bg-sky-500 border-sky-600 text-white ring-4 ring-sky-200/80"
                                  : step === "intermediate"
                                    ? "bg-white border-sky-400 text-sky-600 ring-4 ring-sky-200/70"
                                    : "bg-sky-50 border-dashed border-sky-300 text-sky-400"
                              }`}
                            >
                              {intermediateValue ?? "?"}
                            </motion.div>
                          </>
                        )}
                      </div>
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
                          !useGuidedSplit
                            ? finalAnswerValue
                            : isComplete
                              ? problem.answer
                              : null
                        }
                        active={!useGuidedSplit && step === "finalAnswer"}
                        solved={isComplete}
                        shaking={
                          !useGuidedSplit && shaking && step === "finalAnswer"
                        }
                        highlightColor={isComplete ? "emerald" : "none"}
                      />
                    </div>
                  </div>

                  {/* Guided Step 2: Subtract from 10 (10 - B = ?) */}
                  <AnimatePresence>
                    {useGuidedSplit && splitRightSolved && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 24,
                        }}
                        className="w-full space-y-2.5"
                      >
                        <div
                          className={`rounded-2xl border-2 p-3 flex items-center justify-center gap-2.5 sm:gap-3.5 transition-colors ${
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
                            highlightColor={
                              highlightSubAddOnes ? "amber" : "none"
                            }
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
                              className="rounded-2xl bg-amber-50/90 border-2 border-amber-300 p-3 flex items-center justify-center gap-2.5 sm:gap-3.5"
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

            {/* Visual Ten-Frame Hint (Collapsible) */}
            <AnimatePresence initial={false}>
              {!isEditingCustom && canShowTenFrame && !pictureMode && showHint && (
                isTenBondsMode ? (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -8 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    {(() => {
                      const known =
                        tenBond.missingSide === "left"
                          ? tenBond.right
                          : tenBond.left;
                      const missing = tenBond.answer;
                      return (
                        <div className="rounded-2xl bg-amber-50/90 border-2 border-amber-200/80 p-3 sm:p-4 flex flex-col items-center gap-2.5">
                          <div className="grid grid-cols-5 gap-1.5 p-2.5 rounded-xl bg-white border-2 border-emerald-200">
                            {Array.from({ length: 10 }, (_, idx) => {
                              const isKnown = idx < known;
                              return (
                                <div
                                  key={idx}
                                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center border ${
                                    !isKnown && !tenBondSolved
                                      ? "border-dashed border-sky-400 bg-sky-50/70"
                                      : "border-slate-200/80 bg-slate-50/50"
                                  }`}
                                >
                                  {isKnown ? (
                                    <div className="w-6 h-6 rounded-full bg-rose-400 shadow-sm" />
                                  ) : tenBondSolved ? (
                                    <motion.div
                                      initial={{ scale: 0.3, opacity: 0 }}
                                      animate={{ scale: 1, opacity: 1 }}
                                      transition={{
                                        type: "spring",
                                        stiffness: 400,
                                        damping: 20,
                                      }}
                                      className="w-6 h-6 rounded-full bg-sky-400 ring-2 ring-sky-200 shadow-sm"
                                    />
                                  ) : null}
                                </div>
                              );
                            })}
                          </div>
                          <p className="text-center text-xs sm:text-sm font-semibold text-amber-800">
                            {t.tenBondsFrameCaption(
                              known,
                              missing,
                              tenBondSolved
                            )}
                          </p>
                        </div>
                      );
                    })()}
                  </motion.div>
                ) : (
                  <TenFrameHint
                    problem={problem}
                    step={step}
                    helperOn={helperOn}
                    t={t}
                  />
                )
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT COLUMN: On-Screen Kid Numpad or Next Problem CTA */}
          <div className="w-full flex flex-col justify-center md:sticky md:top-4">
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
                    className="w-full py-5 px-6 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white text-xl sm:text-2xl font-black shadow-lg border-b-4 border-emerald-600 flex items-center justify-center gap-2"
                  >
                    <span>
                      {isCustomMode ? t.customNext : t.nextProblem}
                    </span>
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
      </div>
    </div>
  );
}
