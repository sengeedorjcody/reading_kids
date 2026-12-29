"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getKanjiPrimaryReading, KanjiItem, KanjiLevel } from "@/constants/kanjiLevels";
import { KANJI_REVIEW_SENTENCES, KanjiReviewSentence } from "@/constants/kanjiReviewSentences";
import { useSpeech } from "@/hooks/useSpeech";

const STORAGE_KEY = "reading_kids_kanji1_progress_v1";

interface Kanji1Progress {
  currentLevel: number; // 1..10
  completedLevels: number[];
}

function loadProgress(): Kanji1Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { currentLevel: 1, completedLevels: [] };
    const parsed = JSON.parse(raw);
    return {
      currentLevel:
        typeof parsed.currentLevel === "number" && parsed.currentLevel >= 1
          ? parsed.currentLevel
          : 1,
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
    };
  } catch {
    return { currentLevel: 1, completedLevels: [] };
  }
}

function saveProgress(p: Kanji1Progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {}
}

function speechText(kunyomi: string): string {
  return kunyomi.split("/")[0].replace(/・/g, "").trim();
}

// ── 1. CANDY CRUSH-STYLE WINDING LEVEL MAP ────────────────────────────────────
// Dynamically generates a compact S-curve layout for any number of levels (Level 1 at bottom -> top)
const MAP_W = 340;
const STEP_Y = 72;
const TOP_PAD = 58;
const BOTTOM_PAD = 62;

const NODE_PALETTE = [
  { color: "from-orange-400 to-rose-500", ring: "border-orange-200" },
  { color: "from-amber-400 to-orange-500", ring: "border-amber-200" },
  { color: "from-emerald-400 to-teal-500", ring: "border-emerald-200" },
  { color: "from-green-400 to-emerald-600", ring: "border-green-200" },
  { color: "from-sky-400 to-blue-500", ring: "border-sky-200" },
  { color: "from-pink-400 to-rose-500", ring: "border-pink-200" },
  { color: "from-violet-400 to-purple-600", ring: "border-violet-200" },
  { color: "from-indigo-400 to-blue-600", ring: "border-indigo-200" },
  { color: "from-fuchsia-400 to-pink-600", ring: "border-fuchsia-200" },
  { color: "from-red-500 to-amber-500", ring: "border-yellow-200" },
  { color: "from-teal-400 to-cyan-500", ring: "border-teal-200" },
  { color: "from-purple-500 to-indigo-600", ring: "border-purple-200" },
];

function computeMapLayout(count: number) {
  const mapH = TOP_PAD + Math.max(0, count - 1) * STEP_Y + BOTTOM_PAD;
  const positions = Array.from({ length: count }, (_, idx) => {
    const y = mapH - BOTTOM_PAD - idx * STEP_Y;
    let x: number;
    if (idx === 0 || idx === count - 1) {
      x = 170;
    } else {
      x = idx % 2 === 1 ? 250 : 92;
    }
    const pal = NODE_PALETTE[idx % NODE_PALETTE.length];
    return { x, y, ...pal };
  });
  return { mapH, positions, pathD: buildSmoothPath(positions) };
}

function buildSmoothPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const midY = (p0.y + p1.y) / 2;
    d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function Kanji1SagaMap({
  levels,
  progress,
  onSelectLevel,
}: {
  levels: KanjiLevel[];
  progress: Kanji1Progress;
  onSelectLevel: (levelNum: number) => void;
}) {
  const currentNodeRef = useRef<HTMLButtonElement>(null);

  // Always scroll map directly to the user's current level when entering the map or when level loads from localStorage
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      currentNodeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(raf);
  }, [progress.currentLevel]);

  const completedSet = new Set(progress.completedLevels);
  const { mapH, positions, pathD } = computeMapLayout(levels.length);

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-b from-sky-300 via-emerald-300 to-lime-400 relative overflow-x-hidden pb-12">
      {/* Sticky Candy-style Top HUD */}
      <div className="sticky top-0 z-30 px-3 pt-2.5 pb-2 bg-gradient-to-b from-sky-400/95 via-sky-400/80 to-transparent backdrop-blur-sm">
        <div className="max-w-sm mx-auto flex items-center justify-between gap-2">
          <Link
            href="/"
            className="w-10 h-10 rounded-2xl bg-white/90 hover:bg-white shadow-md border-2 border-white flex items-center justify-center text-gray-800 text-lg font-black active:scale-95 transition-transform"
            aria-label="Home"
          >
            ←
          </Link>

          <div className="flex items-center gap-1.5 bg-white/95 border-2 border-amber-200 rounded-full px-3.5 py-1 shadow-md">
            <span className="text-base">⭐</span>
            <span className="text-sm font-black text-gray-800">
              {completedSet.size} / {levels.length}
            </span>
            <span className="text-[11px] font-bold text-amber-600">Levels</span>
          </div>

          <button
            type="button"
            onClick={() => onSelectLevel(progress.currentLevel)}
            className="px-3.5 py-2 rounded-2xl bg-gradient-to-b from-orange-400 to-rose-500 text-white font-black text-xs shadow-[0_3px_0_#be123c] active:translate-y-0.5 transition-transform border border-orange-200"
          >
            ▶ L{progress.currentLevel}
          </button>
        </div>
      </div>

      {/* Scenic Winding Map Container */}
      <div className="relative max-w-sm mx-auto px-2 pt-10">
        {/* Decorative floating clouds & nature props */}
        <div className="pointer-events-none select-none absolute inset-0 overflow-hidden">
          <div className="absolute top-3 left-4 text-3xl opacity-80">☁️</div>
          <div className="absolute top-12 right-3 text-3xl opacity-75">☁️</div>
          <div className="absolute top-28 left-3 text-2xl opacity-80">🌈</div>
          <div className="absolute top-[220px] right-4 text-3xl opacity-80">🏔️</div>
          <div className="absolute top-[330px] left-4 text-3xl opacity-80">🌸</div>
          <div className="absolute top-[430px] right-4 text-3xl opacity-85">🌲</div>
          <div className="absolute top-[540px] left-4 text-3xl opacity-85">🌻</div>
          <div className="absolute top-[630px] right-4 text-3xl opacity-85">🏡</div>
          <div className="absolute bottom-6 left-6 text-3xl opacity-85">🌳</div>
        </div>

        {/* SVG Path + Interactive Level Nodes */}
        <div
          className="relative w-full mx-auto"
          style={{ aspectRatio: `${MAP_W} / ${mapH}` }}
        >
          <svg
            viewBox={`0 0 ${MAP_W} ${mapH}`}
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
          >
            {/* Outer path shadow */}
            <path
              d={pathD}
              fill="none"
              stroke="rgba(15, 23, 42, 0.16)"
              strokeWidth="22"
              strokeLinecap="round"
              transform="translate(0, 5)"
            />
            {/* Cream candy road base */}
            <path
              d={pathD}
              fill="none"
              stroke="#fef9c3"
              strokeWidth="20"
              strokeLinecap="round"
            />
            {/* Dashed white candy stripes */}
            <path
              d={pathD}
              fill="none"
              stroke="#ffffff"
              strokeWidth="11"
              strokeDasharray="10 12"
              strokeLinecap="round"
            />
          </svg>

          {levels.map((lvl, idx) => {
            const pos = positions[idx] || positions[0];
            const isCurrent = progress.currentLevel === lvl.level;
            const isDone = completedSet.has(lvl.level);

            return (
              <div
                key={lvl.level}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center ${
                  isCurrent ? "z-20" : "z-10"
                }`}
                style={{
                  left: `${(pos.x / MAP_W) * 100}%`,
                  top: `${(pos.y / mapH) * 100}%`,
                }}
              >
                {/* Bouncing player marker on Current Level */}
                {isCurrent && (
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap animate-bounce z-30">
                    <span className="px-2 py-0.5 rounded-full bg-yellow-300 text-amber-950 text-[10px] font-black shadow-md border border-white">
                      🐻 ЭНД БАЙНА
                    </span>
                  </div>
                )}

                {/* Glossy 3D Level Button */}
                <button
                  ref={isCurrent ? currentNodeRef : undefined}
                  type="button"
                  onClick={() => onSelectLevel(lvl.level)}
                  className={`relative w-[54px] h-[54px] sm:w-16 sm:h-16 rounded-full bg-gradient-to-b ${pos.color} border-[3px] ${
                    isCurrent ? "border-yellow-200 ring-4 ring-yellow-300/85 scale-110" : pos.ring
                  } shadow-[0_5px_0_rgba(0,0,0,0.24)] hover:scale-110 active:translate-y-1 transition-all flex flex-col items-center justify-center text-white`}
                >
                  {/* Gloss highlight */}
                  <span className="pointer-events-none absolute top-1 left-2.5 right-2.5 h-2.5 rounded-full bg-white/35" />
                  <span className="text-sm sm:text-base leading-none">{lvl.icon}</span>
                  <span className="text-base sm:text-lg font-black leading-none drop-shadow">
                    {lvl.level}
                  </span>
                </button>

                {/* Stars row */}
                <div className="flex items-center gap-0.5 mt-0.5 text-[10px] drop-shadow">
                  <span className={isDone ? "opacity-100" : "opacity-30 grayscale"}>⭐</span>
                  <span className={isDone ? "opacity-100 -mt-0.5 text-xs" : "opacity-30 grayscale -mt-0.5 text-xs"}>
                    ⭐
                  </span>
                  <span className={isDone ? "opacity-100" : "opacity-30 grayscale"}>⭐</span>
                </div>

                {/* Compact Title Pill */}
                <div className="px-2 py-0.5 rounded-full bg-white/92 shadow-sm border border-white text-[10px] font-black text-gray-800 whitespace-nowrap leading-tight">
                  {lvl.titleMongolian}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── 2. SINGLE REELS SLIDE CARD (TAP TO FLIP + SPEAKER) ────────────────────────
function ReelsKanjiSlide({
  item,
  level,
  index,
  total,
  speak,
}: {
  item: KanjiItem;
  level: KanjiLevel;
  index: number;
  total: number;
  speak: (t: string) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!item.imageUrl) {
      setImgLoaded(true);
      return;
    }
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [item.imageUrl]);

  const primaryReading = getKanjiPrimaryReading(item);
  const kunClean = item.kunyomi.split("/")[0].replace(/・/g, "").trim();
  const hasCounterExample = item.kunyomi.includes("・つ");

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    speak(primaryReading);
  };

  const handleSpeakExample = (e: React.MouseEvent) => {
    e.stopPropagation();
    speak(hasCounterExample ? kunClean : item.example);
  };

  return (
    <section className="h-[100dvh] w-full snap-start snap-always flex flex-col items-center justify-center px-4 pt-16 pb-8 relative shrink-0">
      {/* 3:4 Flip Card */}
      <div
        onClick={() => setFlipped((f) => !f)}
        className="w-full max-w-[400px] max-h-[76dvh] aspect-[3/4] cursor-pointer select-none"
        style={{ perspective: "1200px" }}
      >
        <div
          className="relative w-full h-full will-change-transform"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            transition: "transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {/* FRONT: IMAGE ONLY + SPEAKER */}
          <div
            className="absolute inset-0 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white/85 bg-[#fdf8f0] flex items-center justify-center"
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
          >
            {item.imageUrl ? (
              <>
                {!imgLoaded && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-orange-50 via-amber-50 to-rose-50 animate-pulse">
                    <div className="w-12 h-12 rounded-full border-4 border-orange-200 border-t-orange-500 animate-spin" />
                    <span
                      className="text-3xl font-black text-orange-300"
                      style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
                    >
                      {item.kanji}
                    </span>
                  </div>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  src={item.imageUrl}
                  alt={item.kanji}
                  draggable={false}
                  decoding="async"
                  onLoad={() => setImgLoaded(true)}
                  onError={() => setImgLoaded(true)}
                  className={`w-full h-full object-contain pointer-events-none transition-opacity duration-200 ${
                    imgLoaded ? "opacity-100" : "opacity-0"
                  }`}
                />
              </>
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-br ${level.gradient} flex flex-col items-center justify-center p-6 text-white`}
              >
                <div className="text-6xl mb-3 drop-shadow">{item.emoji}</div>
                <div
                  className={`font-black leading-none drop-shadow-lg text-center ${
                    item.kanji.length >= 4
                      ? "text-5xl"
                      : item.kanji.length === 3
                        ? "text-6xl"
                        : item.kanji.length === 2
                          ? "text-7xl"
                          : "text-[110px]"
                  }`}
                  style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
                >
                  {item.kanji}
                </div>
              </div>
            )}

            {/* Speaker Button (hidden while flipped so iOS Safari never bleeds it through) */}
            <button
              type="button"
              onClick={handleSpeak}
              aria-label="Play pronunciation"
              className={`absolute bottom-4 right-4 w-14 h-14 rounded-full bg-white/95 hover:bg-white text-gray-900 shadow-xl border-2 border-orange-200 flex items-center justify-center text-2xl active:scale-90 transition-all z-10 ${
                flipped ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
            >
              🔊
            </button>
          </div>

          {/* BACK: HIRAGANA + ROMAJI + ENGLISH + EXAMPLE */}
          <div
            className="absolute inset-0 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-orange-300/85 bg-gradient-to-br from-white via-orange-50 to-rose-50 p-5 flex flex-col items-center justify-between text-center"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="w-full flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-xs font-black">
                Level {level.level} · {item.strokes} かく
              </span>
              <button
                type="button"
                onClick={handleSpeak}
                aria-label="Play pronunciation"
                className="w-11 h-11 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-md flex items-center justify-center text-xl active:scale-90 transition-transform"
              >
                🔊
              </button>
            </div>

            <div className="space-y-2 my-auto w-full">
              <div
                className={`font-black text-gray-900 leading-none ${
                  item.kanji.length >= 4
                    ? "text-4xl"
                    : item.kanji.length === 3
                      ? "text-5xl"
                      : item.kanji.length === 2
                        ? "text-6xl"
                        : "text-7xl"
                }`}
                style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
              >
                {item.kanji}
              </div>

              <div className="pt-0.5">
                <div className="text-[10px] font-black uppercase tracking-widest text-pink-400">
                  Hiragana
                </div>
                <div className="text-3xl font-black text-pink-600 leading-tight">
                  {primaryReading}
                </div>
                {item.reading ? (
                  <div className="text-xs font-bold text-sky-600 mt-0.5">
                    くん: {item.kunyomi.split("/")[0].trim()}
                  </div>
                ) : (
                  <div className="text-xs font-bold text-sky-600 mt-0.5">おん: {item.onyomi}</div>
                )}
              </div>

              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Romaji
                </div>
                <div className="text-lg font-black font-mono text-gray-700">{item.romaji}</div>
              </div>

              <div className="bg-white/90 rounded-2xl px-4 py-2 border border-orange-100 shadow-sm">
                <div className="text-[10px] font-black uppercase tracking-widest text-orange-400">
                  English
                </div>
                <div className="text-xl font-black text-gray-900 leading-tight">{item.english}</div>
                <div className="text-xs font-bold text-gray-400 mt-0.5">{item.mongolian}</div>
              </div>

              {/* Example box (shows -つ counter form for numbers, or example sentence) */}
              <button
                type="button"
                onClick={handleSpeakExample}
                className="w-full rounded-xl bg-amber-50/90 hover:bg-amber-100/80 border border-amber-200/80 px-3 py-1.5 text-left transition-colors"
              >
                <div className="text-[9px] font-black uppercase tracking-wider text-amber-600 flex items-center justify-between">
                  <span>Example · 例</span>
                  <span>🔊</span>
                </div>
                {hasCounterExample ? (
                  <div className="text-xs font-bold text-gray-700 mt-0.5 truncate">
                    {item.kanji}つ ({kunClean}) · {item.example}
                  </div>
                ) : (
                  <div className="text-xs font-bold text-gray-700 mt-0.5 truncate">
                    {item.example}
                  </div>
                )}
              </button>
            </div>

            <div className="text-[11px] font-bold text-gray-400">👆 Tap to flip back</div>
          </div>
        </div>
      </div>

      {/* Subtle swipe hint on bottom */}
      <div className="mt-3 text-xs font-bold text-white/50">
        {index + 1} / {total} · 👆 Дарж эргүүлэх · ↑ Дээш гүйлгэх
      </div>
    </section>
  );
}

// ── 2B. END-OF-LEVEL SENTENCE REVIEW SLIDE ────────────────────────────────────
function ReelsSentenceReviewSlide({
  level,
  sentences,
  speak,
  onContinue,
}: {
  level: KanjiLevel;
  sentences: KanjiReviewSentence[];
  speak: (t: string) => void;
  onContinue: () => void;
}) {
  const [showAllReadings, setShowAllReadings] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [activeHint, setActiveHint] = useState<{ kanji: string; reading: string; meaning: string } | null>(null);

  // Reset hints when switching level
  useEffect(() => {
    setShowAllReadings(false);
    setRevealedKeys({});
    setActiveHint(null);
  }, [level.level]);

  const sentenceFullText = (s: KanjiReviewSentence) =>
    s.segments.map((seg) => ("kanji" in seg ? seg.kanji : seg.text)).join("");

  const toggleKanji = (key: string, kanji: string, reading: string, meaning: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
    setActiveHint({ kanji, reading, meaning });
    speak(reading);
  };

  return (
    <section className="h-[100dvh] w-full snap-start snap-always flex flex-col items-center justify-center px-4 pt-16 pb-6 relative shrink-0">
      <div className="w-full max-w-md max-h-[82dvh] flex flex-col rounded-[2rem] bg-white/10 border-2 border-orange-300/40 p-4 sm:p-5 shadow-2xl backdrop-blur-md">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-orange-300">
              Level {level.level} · Давтлага
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
              📝 Өгүүлбэрээр давтах
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAllReadings((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all active:scale-95 shrink-0 ${
              showAllReadings
                ? "bg-orange-500 border-orange-300 text-white"
                : "bg-white/10 border-white/20 text-white/85 hover:bg-white/20"
            }`}
          >
            {showAllReadings ? "👁 Нуух" : "👁 Уншлага"}
          </button>
        </div>

        {/* Active tapped kanji mini-hint bar */}
        {activeHint && (
          <div className="mb-2.5 px-3.5 py-2 rounded-2xl bg-orange-500/25 border border-orange-300/40 flex items-center justify-between text-xs shrink-0">
            <div className="flex items-center gap-2">
              <span
                className="text-2xl font-black text-white leading-none"
                style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
              >
                {activeHint.kanji}
              </span>
              <span className="font-black text-amber-200">{activeHint.reading}</span>
              <span className="text-white/75 font-bold">— {activeHint.meaning}</span>
            </div>
            <button
              type="button"
              onClick={() => speak(activeHint.reading)}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              🔊
            </button>
          </div>
        )}

        {/* Sentences list */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-0.5">
          {sentences.map((s, sIdx) => (
            <div
              key={sIdx}
              className="rounded-2xl bg-white/95 text-gray-900 p-3.5 sm:p-4 shadow-md space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-lg sm:text-xl font-bold leading-[2.2] tracking-wide flex-1">
                  {s.segments.map((seg, segIdx) => {
                    if ("text" in seg) {
                      return <span key={segIdx}>{seg.text}</span>;
                    }
                    const kKey = `${sIdx}-${segIdx}`;
                    const isRevealed = showAllReadings || Boolean(revealedKeys[kKey]);
                    return (
                      <button
                        key={segIdx}
                        type="button"
                        onClick={() => toggleKanji(kKey, seg.kanji, seg.reading, seg.meaning)}
                        className="relative inline-flex flex-col items-center align-bottom mx-0.5 px-1.5 py-0.5 rounded-xl bg-orange-100 hover:bg-orange-200 border-b-2 border-orange-400 text-orange-700 font-black transition-colors active:scale-95"
                        style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
                      >
                        <span
                          className={`text-[10px] leading-none font-sans font-black text-pink-600 transition-opacity ${
                            isRevealed ? "opacity-100" : "opacity-0"
                          }`}
                        >
                          {seg.reading}
                        </span>
                        <span className="leading-tight">{seg.kanji}</span>
                      </button>
                    );
                  })}
                </p>

                <button
                  type="button"
                  onClick={() => speak(sentenceFullText(s))}
                  aria-label="Read sentence"
                  className="w-10 h-10 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow flex items-center justify-center text-lg active:scale-90 transition-transform shrink-0 mt-1"
                >
                  🔊
                </button>
              </div>

              <div className="pt-1.5 border-t border-orange-100 text-xs space-y-0.5">
                <p className="font-bold text-gray-700">{s.mongolian}</p>
                <p className="text-gray-400 font-medium">{s.english}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer tip + continue */}
        <div className="pt-3 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] font-bold text-white/60">
            👆 Ханз дээр дарж уншлагыг шалгаарай
          </span>
          <button
            type="button"
            onClick={onContinue}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs shadow active:scale-95 transition-transform shrink-0"
          >
            Дуусгах ↓
          </button>
        </div>
      </div>
    </section>
  );
}

// ── 3. TIKTOK / REELS VERTICAL SNAP FEED FOR A LEVEL ──────────────────────────
function Kanji1ReelsFeed({
  levels,
  levelIndex,
  onBackToMap,
  onChangeLevel,
  onCompleteLevel,
}: {
  levels: KanjiLevel[];
  levelIndex: number;
  onBackToMap: () => void;
  onChangeLevel: (nextLevelNum: number) => void;
  onCompleteLevel: (levelNum: number) => void;
}) {
  const { speak } = useSpeech();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const level = levels[levelIndex];
  const reviewSentences = KANJI_REVIEW_SENTENCES[level.level] ?? [];
  const nextLevel = levelIndex + 1 < levels.length ? levels[levelIndex + 1] : null;
  const prevLevel = levelIndex > 0 ? levels[levelIndex - 1] : null;

  // Reset scroll to top when switching levels
  useEffect(() => {
    setActiveSlide(0);
    scrollerRef.current?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [levelIndex]);

  // Track which snap slide is visible; mark level completed when reaching review/done slide
  const handleScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const h = el.clientHeight || 1;
    const idx = Math.round(el.scrollTop / h);
    setActiveSlide(idx);
    if (idx >= level.items.length) {
      onCompleteLevel(level.level);
    }
  }, [level.items.length, level.level, onCompleteLevel]);

  const scrollToSlide = (slideIndex: number) => {
    const el = scrollerRef.current;
    if (el) el.scrollTo({ top: slideIndex * el.clientHeight, behavior: "smooth" });
  };

  return (
    <div className="fixed inset-0 bg-[#0d1226] overflow-hidden">
      {/* Floating Top HUD */}
      <div className="fixed top-0 left-0 right-0 z-30 px-4 pt-3 pb-2 bg-gradient-to-b from-[#0d1226]/90 to-transparent pointer-events-none">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={onBackToMap}
            className="px-3.5 h-10 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-95 flex items-center gap-1.5 text-white text-xs font-black backdrop-blur-md transition-all"
          >
            <span>🗺️</span>
            <span>Map</span>
          </button>

          <div className="flex items-center gap-2 bg-white/15 border border-white/15 rounded-2xl px-3 py-1.5 backdrop-blur-md">
            <button
              type="button"
              disabled={!prevLevel}
              onClick={() => prevLevel && onChangeLevel(prevLevel.level)}
              className="text-white/80 hover:text-white disabled:opacity-25 font-black px-1 text-base"
              aria-label="Previous level"
            >
              ‹
            </button>
            <div className="text-center">
              <div className="text-[11px] font-black text-orange-300 leading-none">
                LEVEL {level.level} / {levels.length}
              </div>
              <div className="text-[11px] font-bold text-white/80 mt-0.5 leading-none">
                {level.icon} {level.titleMongolian}
              </div>
            </div>
            <button
              type="button"
              disabled={!nextLevel}
              onClick={() => nextLevel && onChangeLevel(nextLevel.level)}
              className="text-white/80 hover:text-white disabled:opacity-25 font-black px-1 text-base"
              aria-label="Next level"
            >
              ›
            </button>
          </div>

          <div className="px-2.5 h-10 rounded-2xl bg-white/15 border border-white/15 flex items-center justify-center text-xs font-black text-white backdrop-blur-md">
            {activeSlide === level.items.length && reviewSentences.length > 0
              ? "📝"
              : `${Math.min(activeSlide + 1, level.items.length)}/${level.items.length}`}
          </div>
        </div>
      </div>

      {/* Right-edge vertical progress dots (8 kanji + sentence review) */}
      <div className="fixed right-2.5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-1.5">
        {level.items.map((item, i) => (
          <button
            key={item.kanji}
            type="button"
            onClick={() => scrollToSlide(i)}
            aria-label={`Kanji ${i + 1}`}
            className={`rounded-full transition-all ${
              i === activeSlide
                ? "w-2 h-6 bg-orange-400 shadow"
                : "w-2 h-2 bg-white/30 hover:bg-white/60"
            }`}
          />
        ))}
        {reviewSentences.length > 0 && (
          <button
            type="button"
            onClick={() => scrollToSlide(level.items.length)}
            aria-label="Sentence Review"
            className={`mt-0.5 rounded-full transition-all ${
              activeSlide === level.items.length
                ? "w-2.5 h-6 bg-emerald-400 shadow"
                : "w-2.5 h-2.5 bg-emerald-400/45 hover:bg-emerald-400/80"
            }`}
          />
        )}
      </div>

      {/* True TikTok / Reels Vertical Snap Scroll Container */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="h-[100dvh] w-full overflow-y-scroll snap-y snap-mandatory scroll-smooth"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {level.items.map((item, i) => (
          <ReelsKanjiSlide
            key={`${level.level}-${item.kanji}`}
            item={item}
            level={level}
            index={i}
            total={level.items.length}
            speak={speak}
          />
        ))}

        {/* End-of-Level Multi-Kanji Sentence Review Slide */}
        {reviewSentences.length > 0 && (
          <ReelsSentenceReviewSlide
            level={level}
            sentences={reviewSentences}
            speak={speak}
            onContinue={() => scrollToSlide(level.items.length + 1)}
          />
        )}

        {/* End-of-Level Celebration Slide */}
        <section className="h-[100dvh] w-full snap-start snap-always flex flex-col items-center justify-center px-6 text-center shrink-0">
          <div className="max-w-sm w-full rounded-[2rem] bg-white/10 border border-white/15 p-8 space-y-5 shadow-2xl backdrop-blur-md">
            <div className="text-7xl">🏆</div>
            <div className="text-2xl">⭐⭐⭐</div>
            <h2 className="text-3xl font-black text-white">Level {level.level} Дууслаа!</h2>
            <p className="text-white/70 text-sm font-bold">
              {level.titleMongolian} — 8 ханз бүгдийг үзлээ!
            </p>
            <div className="flex flex-col gap-3 pt-2">
              {nextLevel && (
                <button
                  type="button"
                  onClick={() => onChangeLevel(nextLevel.level)}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-black text-base shadow-lg active:scale-95 transition-transform"
                >
                  Level {nextLevel.level} эхлэх →
                </button>
              )}
              <button
                type="button"
                onClick={onBackToMap}
                className="w-full py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm active:scale-95 transition-transform"
              >
                🗺️ Level газрын зураг руу буцах
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// ── ROOT COMPONENT ────────────────────────────────────────────────────────────
export default function Kanji1Experience({ levels }: { levels: KanjiLevel[] }) {
  const [progress, setProgress] = useState<Kanji1Progress>({
    currentLevel: 1,
    completedLevels: [],
  });
  const [view, setView] = useState<"map" | "reels">("map");
  const [activeLevelNum, setActiveLevelNum] = useState(1);

  useEffect(() => {
    const saved = loadProgress();
    setProgress(saved);
    setActiveLevelNum(saved.currentLevel);
  }, []);

  const handleSelectLevel = useCallback((levelNum: number) => {
    setActiveLevelNum(levelNum);
    setProgress((prev) => {
      const next = { ...prev, currentLevel: levelNum };
      saveProgress(next);
      return next;
    });
    setView("reels");
  }, []);

  const handleCompleteLevel = useCallback((levelNum: number) => {
    setProgress((prev) => {
      if (prev.completedLevels.includes(levelNum)) return prev;
      const next: Kanji1Progress = {
        ...prev,
        completedLevels: [...prev.completedLevels, levelNum],
      };
      saveProgress(next);
      return next;
    });
  }, []);

  if (view === "map") {
    return (
      <Kanji1SagaMap
        levels={levels}
        progress={progress}
        onSelectLevel={handleSelectLevel}
      />
    );
  }

  const levelIndex = Math.max(
    0,
    levels.findIndex((l) => l.level === activeLevelNum)
  );

  return (
    <Kanji1ReelsFeed
      levels={levels}
      levelIndex={levelIndex}
      onBackToMap={() => setView("map")}
      onChangeLevel={handleSelectLevel}
      onCompleteLevel={handleCompleteLevel}
    />
  );
}
