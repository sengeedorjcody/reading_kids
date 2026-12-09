"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { KanjiLevel } from "@/constants/kanjiLevels";
import { useSpeech } from "@/hooks/useSpeech";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";

function speechText(kunyomi: string): string {
  return kunyomi.split("/")[0].replace(/・/g, "").trim();
}

type SwipeDir = "up" | "down" | "left" | "right";

export default function Kanji1Deck({ levels }: { levels: KanjiLevel[] }) {
  useLockBodyScroll(true);

  const [levelIdx, setLevelIdx] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const { speak } = useSpeech();

  const cardOuterRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const loadedUrlsRef = useRef<Set<string>>(new Set());

  const pointerRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    dx: 0,
    dy: 0,
    axis: null as "x" | "y" | null,
    startTime: 0,
  });
  const busyRef = useRef(false);

  const currentLevel = levels[levelIdx];
  const currentCard = currentLevel.items[cardIdx];

  // Sync loaded state without flashing spinner for already-cached/preloaded images
  useEffect(() => {
    const url = currentCard.imageUrl;
    if (!url) {
      setImgLoaded(true);
      return;
    }
    if (
      loadedUrlsRef.current.has(url) ||
      (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0)
    ) {
      loadedUrlsRef.current.add(url);
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [currentCard.imageUrl]);

  // Preload all images in current level + first image of adjacent levels
  useEffect(() => {
    const urls: string[] = [];
    for (const item of currentLevel.items) {
      if (item.imageUrl) urls.push(item.imageUrl);
    }
    const nextLvl = levels[(levelIdx + 1) % levels.length];
    const prevLvl = levels[(levelIdx - 1 + levels.length) % levels.length];
    if (nextLvl?.items[0]?.imageUrl) urls.push(nextLvl.items[0].imageUrl);
    if (prevLvl?.items[0]?.imageUrl) urls.push(prevLvl.items[0].imageUrl);

    for (const url of urls) {
      if (loadedUrlsRef.current.has(url)) continue;
      const pre = new Image();
      pre.onload = () => loadedUrlsRef.current.add(url);
      pre.src = url;
    }
  }, [currentLevel.items, levelIdx, levels]);

  const setCardStyle = (transform: string, opacity: string, transition: string) => {
    const el = cardOuterRef.current;
    if (!el) return;
    el.style.transition = transition;
    el.style.transform = transform;
    el.style.opacity = opacity;
  };

  const animateTransition = useCallback((dir: SwipeDir, applyChange: () => void) => {
    if (busyRef.current) return;
    busyRef.current = true;

    const exitMap: Record<SwipeDir, string> = {
      up: "translate3d(0, -105vh, 0) scale(0.94)",
      down: "translate3d(0, 105vh, 0) scale(0.94)",
      left: "translate3d(-105vw, 0, 0) rotate(-8deg)",
      right: "translate3d(105vw, 0, 0) rotate(8deg)",
    };
    const enterFromMap: Record<SwipeDir, string> = {
      up: "translate3d(0, 56px, 0) scale(0.95)",
      down: "translate3d(0, -56px, 0) scale(0.95)",
      left: "translate3d(56px, 0, 0) scale(0.95)",
      right: "translate3d(-56px, 0, 0) scale(0.95)",
    };

    // 1. Glide current card out smoothly
    setCardStyle(
      exitMap[dir],
      "0",
      "transform 0.19s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.16s ease-out"
    );

    setTimeout(() => {
      // 2. Swap card state & position off-screen on opposite side (no transition)
      setCardStyle(enterFromMap[dir], "0", "none");
      setFlipped(false);
      applyChange();

      // 3. On next frame, glide new card smoothly into center
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setCardStyle(
            "translate3d(0, 0, 0) scale(1)",
            "1",
            "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease-out"
          );
          setTimeout(() => {
            busyRef.current = false;
          }, 240);
        });
      });
    }, 185);
  }, []);

  const goNextKanji = useCallback(() => {
    animateTransition("up", () => {
      setCardIdx((i) => (i + 1) % currentLevel.items.length);
    });
  }, [animateTransition, currentLevel.items.length]);

  const goPrevKanji = useCallback(() => {
    animateTransition("down", () => {
      setCardIdx((i) => (i - 1 + currentLevel.items.length) % currentLevel.items.length);
    });
  }, [animateTransition, currentLevel.items.length]);

  const goNextLevel = useCallback(() => {
    animateTransition("left", () => {
      setLevelIdx((l) => (l + 1) % levels.length);
      setCardIdx(0);
    });
  }, [animateTransition, levels.length]);

  const goPrevLevel = useCallback(() => {
    animateTransition("right", () => {
      setLevelIdx((l) => (l - 1 + levels.length) % levels.length);
      setCardIdx(0);
    });
  }, [animateTransition, levels.length]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        goNextKanji();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        goPrevKanji();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNextLevel();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrevLevel();
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNextKanji, goPrevKanji, goNextLevel, goPrevLevel]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busyRef.current) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
      axis: null,
      startTime: performance.now(),
    };
    setCardStyle("translate3d(0, 0, 0)", "1", "none");
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointerRef.current;
    if (!p.active || busyRef.current) return;

    const rawDx = e.clientX - p.startX;
    const rawDy = e.clientY - p.startY;

    // Lock drag axis after 6px of movement so diagonal jitters disappear
    if (!p.axis && (Math.abs(rawDx) > 6 || Math.abs(rawDy) > 6)) {
      p.axis = Math.abs(rawDy) >= Math.abs(rawDx) ? "y" : "x";
    }

    if (p.axis === "y") {
      p.dx = 0;
      p.dy = rawDy;
      const scale = Math.max(0.94, 1 - Math.abs(rawDy) / 1400);
      setCardStyle(`translate3d(0, ${rawDy}px, 0) scale(${scale})`, "1", "none");
    } else if (p.axis === "x") {
      p.dx = rawDx;
      p.dy = 0;
      const rot = rawDx * 0.03;
      setCardStyle(`translate3d(${rawDx}px, 0, 0) rotate(${rot}deg)`, "1", "none");
    }
  };

  const handlePointerUp = () => {
    const p = pointerRef.current;
    if (!p.active) return;
    p.active = false;

    const { dx, dy, axis, startTime } = p;
    const elapsed = Math.max(1, performance.now() - startTime);
    const vx = Math.abs(dx) / elapsed; // px/ms
    const vy = Math.abs(dy) / elapsed;

    // Tap -> flip card
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      setCardStyle("translate3d(0, 0, 0) scale(1)", "1", "transform 0.18s ease-out");
      setFlipped((f) => !f);
      return;
    }

    // Trigger swipe by distance OR quick flick velocity
    if (axis === "y") {
      if (dy < -42 || (dy < -20 && vy > 0.35)) {
        goNextKanji();
        return;
      }
      if (dy > 42 || (dy > 20 && vy > 0.35)) {
        goPrevKanji();
        return;
      }
    } else if (axis === "x") {
      if (dx < -48 || (dx < -24 && vx > 0.35)) {
        goNextLevel();
        return;
      }
      if (dx > 48 || (dx > 24 && vx > 0.35)) {
        goPrevLevel();
        return;
      }
    }

    // Spring back to center
    setCardStyle(
      "translate3d(0, 0, 0) scale(1)",
      "1",
      "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)"
    );
  };

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    speak(speechText(currentCard.kunyomi));
  };

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-between px-4 py-4 select-none overflow-hidden touch-none">
      {/* Top Bar */}
      <div className="w-full max-w-md flex items-center justify-between gap-2 z-20">
        <Link
          href="/"
          className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white text-xl transition-all shrink-0"
          aria-label="Back"
        >
          ←
        </Link>

        {/* Level indicator pill */}
        <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-2xl px-3.5 py-2">
          <button
            type="button"
            onClick={goPrevLevel}
            className="text-white/70 hover:text-white font-black px-1 text-base"
            aria-label="Previous level"
          >
            ‹
          </button>
          <div className="text-center">
            <div className="text-xs font-black text-orange-300 leading-none">
              LEVEL {currentLevel.level} / {levels.length}
            </div>
            <div className="text-[11px] font-bold text-white/70 mt-0.5 leading-none">
              {currentLevel.icon} {currentLevel.titleMongolian}
            </div>
          </div>
          <button
            type="button"
            onClick={goNextLevel}
            className="text-white/70 hover:text-white font-black px-1 text-base"
            aria-label="Next level"
          >
            ›
          </button>
        </div>

        {/* Card count badge */}
        <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-xs font-black text-white shrink-0">
          {cardIdx + 1}/{currentLevel.items.length}
        </div>
      </div>

      {/* Main Card Stage */}
      <div className="relative flex-1 w-full max-w-md flex items-center justify-center my-3">
        {/* Vertical progress dots on right edge */}
        <div className="absolute -right-1 sm:-right-6 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-20">
          {currentLevel.items.map((item, i) => (
            <button
              key={item.kanji}
              type="button"
              onClick={() => {
                setCardIdx(i);
                setFlipped(false);
              }}
              aria-label={`Kanji ${i + 1}`}
              className={`rounded-full transition-all ${
                i === cardIdx
                  ? "w-2.5 h-6 bg-orange-400 shadow-md"
                  : "w-2 h-2 bg-white/25 hover:bg-white/50"
              }`}
            />
          ))}
        </div>

        {/* Draggable / Swipable 3D Flip Card (3:4 mobile portrait, GPU-accelerated) */}
        <div
          ref={cardOuterRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-full max-h-[72vh] aspect-[3/4] max-w-[90vw] cursor-grab active:cursor-grabbing will-change-transform"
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
            {/* ── FRONT: IMAGE ONLY + SPEAKER BUTTON ── */}
            <div
              className="absolute inset-0 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white/80 bg-[#fdf8f0] flex items-center justify-center"
              style={{ backfaceVisibility: "hidden" }}
            >
              {currentCard.imageUrl ? (
                <>
                  {!imgLoaded && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-orange-50 via-amber-50 to-rose-50 animate-pulse">
                      <div className="w-12 h-12 rounded-full border-4 border-orange-200 border-t-orange-500 animate-spin" />
                      <span
                        className="text-3xl font-black text-orange-300"
                        style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
                      >
                        {currentCard.kanji}
                      </span>
                    </div>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={imgRef}
                    src={currentCard.imageUrl}
                    alt={currentCard.kanji}
                    draggable={false}
                    decoding="async"
                    onLoad={() => {
                      if (currentCard.imageUrl) loadedUrlsRef.current.add(currentCard.imageUrl);
                      setImgLoaded(true);
                    }}
                    onError={() => setImgLoaded(true)}
                    className={`w-full h-full object-contain pointer-events-none transition-opacity duration-150 ${
                      imgLoaded ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </>
              ) : (
                <div
                  className={`w-full h-full bg-gradient-to-br ${currentLevel.gradient} flex flex-col items-center justify-center p-6 text-white`}
                >
                  <div className="text-6xl mb-3 drop-shadow">{currentCard.emoji}</div>
                  <div
                    className="text-[110px] font-black leading-none drop-shadow-lg"
                    style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
                  >
                    {currentCard.kanji}
                  </div>
                </div>
              )}

              {/* Speaker Button */}
              <button
                type="button"
                onClick={handleSpeak}
                aria-label="Play pronunciation"
                className="absolute bottom-4 right-4 w-14 h-14 rounded-full bg-white/95 hover:bg-white text-gray-900 shadow-xl border-2 border-orange-200 flex items-center justify-center text-2xl active:scale-90 transition-transform z-10"
              >
                🔊
              </button>
            </div>

            {/* ── BACK: HIRAGANA + ROMAJI + ENGLISH ── */}
            <div
              className="absolute inset-0 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-orange-300/80 bg-gradient-to-br from-white via-orange-50 to-rose-50 p-6 flex flex-col items-center justify-between text-center"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              <div className="w-full flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-xs font-black">
                  Level {currentLevel.level} · {currentCard.strokes} かく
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

              <div className="space-y-3 my-auto">
                <div
                  className="text-7xl font-black text-gray-900 leading-none"
                  style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
                >
                  {currentCard.kanji}
                </div>

                {/* Hiragana */}
                <div className="pt-1">
                  <div className="text-[10px] font-black uppercase tracking-widest text-pink-400">
                    Hiragana
                  </div>
                  <div className="text-3xl font-black text-pink-600 leading-tight">
                    {currentCard.kunyomi}
                  </div>
                  <div className="text-xs font-bold text-sky-600 mt-0.5">
                    おん: {currentCard.onyomi}
                  </div>
                </div>

                {/* Romaji */}
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                    Romaji
                  </div>
                  <div className="text-xl font-black font-mono text-gray-700">
                    {currentCard.romaji}
                  </div>
                </div>

                {/* English Translation */}
                <div className="bg-white/90 rounded-2xl px-5 py-2.5 border border-orange-100 shadow-sm">
                  <div className="text-[10px] font-black uppercase tracking-widest text-orange-400">
                    English
                  </div>
                  <div className="text-2xl font-black text-gray-900">{currentCard.english}</div>
                  <div className="text-xs font-bold text-gray-400 mt-0.5">
                    {currentCard.mongolian}
                  </div>
                </div>
              </div>

              <div className="text-[11px] font-bold text-gray-400">
                👆 Tap to flip back
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Gesture Hints */}
      <div className="w-full max-w-md flex items-center justify-between gap-2 text-[11px] font-bold text-white/60 pb-1">
        <button
          type="button"
          onClick={goPrevLevel}
          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:scale-95 transition-all"
        >
          ← Level
        </button>
        <button
          type="button"
          onClick={goNextKanji}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:scale-95 transition-all text-white/80"
        >
          ↑ Дараагийн ханз · Tap Flip
        </button>
        <button
          type="button"
          onClick={goNextLevel}
          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:scale-95 transition-all"
        >
          Level →
        </button>
      </div>
    </div>
  );
}
