"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { LibraryBook, LibraryTextBlock } from "@/data/libraryBooks";

const SPEED_STORAGE_KEY = "library_reading_speed";
const SPEED_PRESETS = [
  { label: "0.5x", value: 0.5, hint: "Маш удаан" },
  { label: "0.75x", value: 0.75, hint: "Удаан" },
  { label: "1.0x", value: 1.0, hint: "Хэвийн" },
  { label: "1.25x", value: 1.25, hint: "Хурдан" },
  { label: "1.5x", value: 1.5, hint: "Маш хурдан" },
];

type PlayMode = "idle" | "single" | "page" | "book";

type PauseType = "word" | "comma" | "sentence";

interface SpokenChunk {
  text: string;
  pauseType: PauseType;
}

function splitIntoSpokenChunks(text: string): SpokenChunk[] {
  const normalized = text.replace(/([、。！？!?])(?=\S)/g, "$1 ");
  const parts = normalized.split(/[\s　]+/).filter(Boolean);
  return parts.map((part) => {
    let pauseType: PauseType = "word";
    if (/[。！？!?]$/.test(part)) {
      pauseType = "sentence";
    } else if (/[、,]$/.test(part)) {
      pauseType = "comma";
    }
    return { text: part, pauseType };
  });
}

function getChunkGapMs(pauseType: PauseType, speed: number): number {
  const slowness = Math.max(0, 1 - speed);
  if (slowness <= 0) return 0;
  if (pauseType === "sentence") return Math.round(slowness * 2100);
  if (pauseType === "comma") return Math.round(slowness * 1600);
  return Math.round(slowness * 1200);
}

function getEffectiveVoiceRate(speed: number): number {
  if (speed >= 1) return speed;
  // Keep voice articulation clear while letting inter-word pauses handle slow pacing
  const slowness = 1 - speed;
  return Math.max(0.72, Math.round((1 - slowness * 0.45) * 100) / 100);
}

function pickJapaneseVoice(): SpeechSynthesisVoice | undefined {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === "ja-JP" && v.localService) ??
    voices.find((v) => v.lang.startsWith("ja") && v.localService) ??
    voices.find((v) => v.lang === "ja-JP") ??
    voices.find((v) => v.lang.startsWith("ja"))
  );
}

export default function LibraryBookReader({ book }: { book: LibraryBook }) {
  const [pageIndex, setPageIndex] = useState(0);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [playMode, setPlayMode] = useState<PlayMode>("idle");
  const [speed, setSpeed] = useState<number>(0.85);
  const [showMn, setShowMn] = useState<boolean>(true);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [showSpeedPanel, setShowSpeedPanel] = useState<boolean>(false);

  const speedRef = useRef<number>(0.85);
  const playSessionRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const currentPage = book.pages[pageIndex];
  const totalPages = book.pages.length;

  // Load saved reading speed
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SPEED_STORAGE_KEY);
      if (saved) {
        const parsed = parseFloat(saved);
        if (!Number.isNaN(parsed) && parsed >= 0.4 && parsed <= 1.6) {
          setSpeed(parsed);
          speedRef.current = parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Warm up voices list on mount
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const updateSpeed = useCallback((next: number) => {
    const clamped = Math.round(Math.min(1.6, Math.max(0.4, next)) * 100) / 100;
    setSpeed(clamped);
    speedRef.current = clamped;
    try {
      localStorage.setItem(SPEED_STORAGE_KEY, String(clamped));
    } catch {
      // ignore
    }
  }, []);

  const stopReading = useCallback((): boolean => {
    playSessionRef.current += 1;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    utteranceRef.current = null;
    let wasBusy = false;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const ss = window.speechSynthesis;
      if (ss.speaking || ss.pending) {
        wasBusy = true;
        ss.cancel();
      }
    }
    setActiveBlockId(null);
    setPlayMode("idle");
    return wasBusy;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      playSessionRef.current += 1;
      if (timerRef.current) clearTimeout(timerRef.current);
      utteranceRef.current = null;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakSingleUtterance = useCallback(
    (
      text: string,
      rate: number,
      sessionId: number,
      onDone: () => void
    ) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        onDone();
        return;
      }
      const ss = window.speechSynthesis;

      const startSpeaking = () => {
        if (playSessionRef.current !== sessionId) return;
        if (ss.paused) ss.resume();

        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = book.language;
        utter.rate = rate;
        utter.pitch = 1.05;
        const voice = pickJapaneseVoice();
        if (voice) utter.voice = voice;

        // Hold a strong reference so Chrome doesn't GC the utterance mid-speech
        utteranceRef.current = utter;

        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          if (utteranceRef.current === utter) {
            utteranceRef.current = null;
          }
          if (playSessionRef.current !== sessionId) return;
          onDone();
        };

        utter.onend = finish;
        utter.onerror = finish;
        ss.speak(utter);
      };

      if (ss.getVoices().length === 0) {
        ss.addEventListener("voiceschanged", startSpeaking, { once: true });
      } else {
        startSpeaking();
      }
    },
    [book.language]
  );

  // Speak a block; at slower speeds (< 1.0x), split into words/phrases with speed-scaled gaps
  const speakUtterance = useCallback(
    (
      text: string,
      sessionId: number,
      onDone: () => void
    ) => {
      if (speedRef.current >= 1) {
        speakSingleUtterance(text, speedRef.current, sessionId, onDone);
        return;
      }

      const chunks = splitIntoSpokenChunks(text);
      if (chunks.length <= 1) {
        speakSingleUtterance(
          text,
          getEffectiveVoiceRate(speedRef.current),
          sessionId,
          onDone
        );
        return;
      }

      const speakChunkAt = (idx: number) => {
        if (playSessionRef.current !== sessionId) return;
        const chunk = chunks[idx];
        if (!chunk) {
          onDone();
          return;
        }

        const currentSpeed = speedRef.current;
        const rate = getEffectiveVoiceRate(currentSpeed);
        speakSingleUtterance(chunk.text, rate, sessionId, () => {
          if (playSessionRef.current !== sessionId) return;
          if (idx + 1 >= chunks.length) {
            onDone();
            return;
          }
          const gapMs = getChunkGapMs(chunk.pauseType, speedRef.current);
          if (gapMs > 0) {
            timerRef.current = setTimeout(() => {
              speakChunkAt(idx + 1);
            }, gapMs);
          } else {
            speakChunkAt(idx + 1);
          }
        });
      };

      speakChunkAt(0);
    },
    [speakSingleUtterance]
  );

  // Tap a single text block (from image hotspot or bottom chip)
  const speakBlock = useCallback(
    (block: LibraryTextBlock) => {
      const wasBusy = stopReading();
      const sessionId = playSessionRef.current;
      setPlayMode("single");
      setActiveBlockId(block.id);

      const run = () => {
        speakUtterance(block.spokenText, sessionId, () => {
          setActiveBlockId(null);
          setPlayMode("idle");
        });
      };

      if (wasBusy) {
        timerRef.current = setTimeout(run, 60);
      } else {
        run();
      }
    },
    [speakUtterance, stopReading]
  );

  // Read all blocks on a specific page, optionally continuing through the whole book
  const readFromPage = useCallback(
    (startPageIdx: number, mode: "page" | "book") => {
      const wasBusy = stopReading();
      const sessionId = playSessionRef.current;
      setPlayMode(mode);

      const playStep = (pIdx: number, bIdx: number) => {
        if (playSessionRef.current !== sessionId) return;
        const page = book.pages[pIdx];
        if (!page) {
          setActiveBlockId(null);
          setPlayMode("idle");
          return;
        }

        if (bIdx === 0) {
          setPageIndex(pIdx);
        }

        const block = page.blocks[bIdx];
        if (!block) {
          if (mode === "book" && pIdx + 1 < book.pages.length) {
            setActiveBlockId(null);
            // Give the reader a moment to enjoy wordless illustration spreads
            const pauseMs = page.blocks.length === 0 ? 2200 : 850;
            timerRef.current = setTimeout(() => {
              playStep(pIdx + 1, 0);
            }, pauseMs);
          } else {
            setActiveBlockId(null);
            setPlayMode("idle");
          }
          return;
        }

        setActiveBlockId(block.id);
        speakUtterance(block.spokenText, sessionId, () => {
          const nextBlockDelay = Math.round(420 / Math.min(1, speedRef.current));
          timerRef.current = setTimeout(() => {
            playStep(pIdx, bIdx + 1);
          }, nextBlockDelay);
        });
      };

      if (wasBusy) {
        timerRef.current = setTimeout(() => playStep(startPageIdx, 0), 60);
      } else {
        playStep(startPageIdx, 0);
      }
    },
    [book.pages, speakUtterance, stopReading]
  );

  const goToPage = useCallback(
    (nextIdx: number) => {
      if (nextIdx < 0 || nextIdx >= totalPages) return;
      stopReading();
      setPageIndex(nextIdx);
    },
    [stopReading, totalPages]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToPage(pageIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPage(pageIndex - 1);
      } else if (e.key === " ") {
        e.preventDefault();
        if (playMode !== "idle") stopReading();
        else readFromPage(pageIndex, "page");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goToPage, pageIndex, playMode, readFromPage, stopReading]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 55) {
      if (dx < 0) goToPage(pageIndex + 1);
      else goToPage(pageIndex - 1);
    }
  };

  const isPlaying = playMode !== "idle";

  return (
    <div
      className="min-h-screen flex flex-col text-white select-none"
      style={{
        background:
          "linear-gradient(160deg, #1b1829 0%, #16213e 45%, #112640 100%)",
      }}
    >
      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 px-3 py-2.5 md:px-6 bg-black/35 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/library"
            onClick={stopReading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-sm font-bold transition"
          >
            <span>←</span>
            <span className="hidden sm:inline">Library</span>
          </Link>
          <div className="min-w-0">
            <h1 className="text-base md:text-lg font-black leading-tight truncate">
              {book.title}{" "}
              <span className="text-xs font-semibold text-amber-300/90">
                {book.titleMn}
              </span>
            </h1>
            <p className="text-[11px] text-white/55 truncate">
              Хуудас {currentPage.label} · {pageIndex + 1} / {totalPages}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Speed pill toggle */}
          <button
            type="button"
            onClick={() => setShowSpeedPanel((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition active:scale-95 border ${
              showSpeedPanel
                ? "bg-amber-400 text-slate-900 border-amber-300"
                : "bg-white/10 text-amber-200 border-white/15 hover:bg-white/15"
            }`}
            title="Уншилтын хурд тохируулах"
          >
            🐢 {speed.toFixed(2).replace(/0$/, "")}x
          </button>

          {/* Hotspot visibility toggle */}
          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 border ${
              showHotspots
                ? "bg-sky-500/25 text-sky-200 border-sky-400/40"
                : "bg-white/5 text-white/50 border-white/10"
            }`}
            title="Зураг дээрх текст хүрээ харуулах"
          >
            ✨ <span className="hidden sm:inline">Хүрээ</span>
          </button>

          {/* Mongolian translation toggle */}
          <button
            type="button"
            onClick={() => setShowMn((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 border ${
              showMn
                ? "bg-emerald-500/25 text-emerald-200 border-emerald-400/40"
                : "bg-white/5 text-white/50 border-white/10"
            }`}
            title="Монгол орчуулга харуулах"
          >
            MN
          </button>
        </div>
      </header>

      {/* ── Collapsible Speed Control Bar ── */}
      {showSpeedPanel && (
        <div className="px-4 py-3 bg-slate-900/90 border-b border-amber-400/25 backdrop-blur-md">
          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <span className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                Уншилтын хурд
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 text-amber-200 text-xs font-black tabular-nums">
                {speed.toFixed(2)}x
              </span>
            </div>

            <div className="flex items-center gap-2 flex-1">
              <span className="text-sm" aria-hidden>🐢</span>
              <input
                type="range"
                min={0.4}
                max={1.6}
                step={0.05}
                value={speed}
                onChange={(e) => updateSpeed(parseFloat(e.target.value))}
                className="flex-1 accent-amber-400 cursor-pointer"
                aria-label="Reading speed"
              />
              <span className="text-sm" aria-hidden>🐇</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SPEED_PRESETS.map((p) => {
                const selected = Math.abs(speed - p.value) < 0.03;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => updateSpeed(p.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition active:scale-95 ${
                      selected
                        ? "bg-amber-400 text-slate-950 shadow"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Main Book Stage ── */}
      <main
        className="flex-1 flex flex-col items-center justify-center px-2 py-3 md:px-6 md:py-4 relative"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="w-full max-w-5xl flex items-center justify-center gap-2 md:gap-4">
          {/* Prev page button (desktop/tablet) */}
          <button
            type="button"
            onClick={() => goToPage(pageIndex - 1)}
            disabled={pageIndex === 0}
            aria-label="Өмнөх хуудас"
            className="hidden sm:flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-20 disabled:cursor-not-allowed active:scale-90 text-xl font-black transition shrink-0"
          >
            ‹
          </button>

          {/* Book page container */}
          <div
            className={`relative rounded-xl md:rounded-2xl overflow-hidden bg-white shadow-[0_20px_60px_rgba(0,0,0,0.65)] ring-1 ring-white/20 ${
              currentPage.isSpread
                ? "w-full max-w-4xl"
                : "w-full max-w-xl"
            }`}
          >
            {/* Original book page / spread image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentPage.image}
              alt={`${book.title} - ${currentPage.label}`}
              className="w-full h-auto block select-none"
              draggable={false}
            />

            {/* Subtle center book spine shadow for 2-page spreads */}
            {currentPage.isSpread && (
              <div
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 md:w-8"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.14) 45%, rgba(0,0,0,0.22) 50%, rgba(0,0,0,0.10) 58%, rgba(0,0,0,0) 100%)",
                }}
              />
            )}

            {/* Interactive clickable text hotspots positioned over the book text */}
            {currentPage.blocks.map((block) => {
              const isActive = activeBlockId === block.id;
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => speakBlock(block)}
                  title={`${block.text.replace(/\n/g, " ")} — дарж сонсох`}
                  aria-label={block.text.replace(/\n/g, " ")}
                  style={{
                    left: `${block.box.x}%`,
                    top: `${block.box.y}%`,
                    width: `${block.box.w}%`,
                    height: `${block.box.h}%`,
                  }}
                  className={`absolute rounded-xl transition-all duration-200 cursor-pointer group focus:outline-none ${
                    isActive
                      ? "bg-amber-300/35 ring-4 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.85)] scale-[1.03] z-20"
                      : showHotspots
                      ? "bg-amber-200/10 hover:bg-amber-300/25 border-2 border-dashed border-amber-400/55 hover:border-amber-300 z-10"
                      : "bg-transparent hover:bg-amber-300/20 z-10"
                  }`}
                >
                  {isActive && (
                    <span className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-amber-400 text-slate-950 text-xs flex items-center justify-center shadow-lg animate-bounce">
                      🔊
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Next page button (desktop/tablet) */}
          <button
            type="button"
            onClick={() => goToPage(pageIndex + 1)}
            disabled={pageIndex === totalPages - 1}
            aria-label="Дараагийн хуудас"
            className="hidden sm:flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-20 disabled:cursor-not-allowed active:scale-90 text-xl font-black transition shrink-0"
          >
            ›
          </button>
        </div>

        {/* Mobile page flip buttons */}
        <div className="flex sm:hidden items-center justify-between w-full max-w-4xl mt-3 px-1">
          <button
            type="button"
            onClick={() => goToPage(pageIndex - 1)}
            disabled={pageIndex === 0}
            className="px-4 py-2 rounded-xl bg-white/10 disabled:opacity-25 text-xs font-bold active:scale-95"
          >
            ‹ Өмнөх
          </button>
          <span className="text-xs text-white/60 font-bold">
            Хуудас {currentPage.label} ({pageIndex + 1}/{totalPages})
          </span>
          <button
            type="button"
            onClick={() => goToPage(pageIndex + 1)}
            disabled={pageIndex === totalPages - 1}
            className="px-4 py-2 rounded-xl bg-white/10 disabled:opacity-25 text-xs font-bold active:scale-95"
          >
            Дараах ›
          </button>
        </div>
      </main>

      {/* ── Bottom Interactive Text & Audio Control Dock ── */}
      <footer className="bg-slate-950/80 backdrop-blur-md border-t border-white/10 px-3 py-3 md:px-6 md:py-4">
        <div className="max-w-4xl mx-auto space-y-3">
          {/* Clickable text blocks for current spread */}
          {currentPage.blocks.length === 0 ? (
            <div className="text-center py-2 text-xs md:text-sm text-white/65 font-semibold">
              ✨ Зургийн хуудас — энэ хуудсанд текст байхгүй
            </div>
          ) : (
            <div className="flex flex-wrap items-stretch justify-center gap-2">
              {currentPage.blocks.map((block) => {
                const isActive = activeBlockId === block.id;
                const widthClass =
                  currentPage.blocks.length === 1
                    ? "max-w-2xl"
                    : "max-w-lg";
                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => speakBlock(block)}
                    className={`flex-1 min-w-[200px] ${widthClass} max-h-44 overflow-y-auto text-left px-3.5 py-2.5 rounded-2xl border transition-all active:scale-[0.98] ${
                      isActive
                        ? "bg-amber-400/25 border-amber-400 text-white shadow-[0_0_20px_rgba(251,191,36,0.35)]"
                        : "bg-white/8 hover:bg-white/15 border-white/15 text-white/95"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm md:text-base font-bold leading-snug whitespace-pre-line">
                        {block.text}
                      </p>
                      <span
                        className={`text-base shrink-0 ${
                          isActive ? "animate-pulse" : "opacity-60"
                        }`}
                      >
                        🔊
                      </span>
                    </div>
                    {showMn && (
                      <p className="mt-1 text-[11px] md:text-xs text-emerald-300/90 font-medium leading-tight">
                        {block.mn}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Playback + Speed Quick Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {isPlaying ? (
              <button
                type="button"
                onClick={stopReading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-black shadow-lg shadow-rose-500/30 active:scale-95 transition"
              >
                <span>⏹</span>
                <span>Зогсоох</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => readFromPage(pageIndex, "page")}
                  disabled={currentPage.blocks.length === 0}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-400 disabled:opacity-35 disabled:cursor-not-allowed text-white text-sm font-black shadow-lg shadow-sky-500/25 active:scale-95 transition"
                >
                  <span>▶️</span>
                  <span>Энэ хуудсыг унших</span>
                </button>
                <button
                  type="button"
                  onClick={() => readFromPage(pageIndex, "book")}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-sm font-black shadow-lg shadow-amber-500/25 active:scale-95 transition"
                >
                  <span>📖</span>
                  <span>Бүтнээр нь унших</span>
                </button>
              </>
            )}

            {/* Inline quick speed selector */}
            <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-white/8 border border-white/10">
              <span className="text-xs text-white/60 font-bold mr-1">Хурд:</span>
              {[0.6, 0.85, 1.0, 1.25].map((val) => {
                const selected = Math.abs(speed - val) < 0.04;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => updateSpeed(val)}
                    className={`px-2 py-1 rounded-xl text-xs font-extrabold transition active:scale-95 ${
                      selected
                        ? "bg-amber-400 text-slate-950"
                        : "text-white/75 hover:bg-white/10"
                    }`}
                  >
                    {val}x
                  </button>
                );
              })}
            </div>
          </div>

          {/* Page jump dots / mini-bar */}
          <div className="flex items-center justify-center gap-1.5 pt-1 overflow-x-auto">
            {book.pages.map((p, idx) => {
              const active = idx === pageIndex;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goToPage(idx)}
                  title={`Хуудас ${p.label}`}
                  className={`h-2.5 rounded-full transition-all ${
                    active
                      ? "w-7 bg-amber-400"
                      : "w-2.5 bg-white/25 hover:bg-white/50"
                  }`}
                  aria-label={`Хуудас ${p.label}`}
                />
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
}
