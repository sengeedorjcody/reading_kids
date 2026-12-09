"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { KanjiLevel } from "@/constants/kanjiLevels";
import { useSpeech } from "@/hooks/useSpeech";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";

function speechText(kunyomi: string): string {
  return kunyomi.split("/")[0].replace(/・/g, "").trim();
}

type FlyDirection = "up" | "down" | "left" | "right" | null;

export default function Kanji1Deck({ levels }: { levels: KanjiLevel[] }) {
  useLockBodyScroll(true);

  const [levelIdx, setLevelIdx] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [fly, setFly] = useState<FlyDirection>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const { speak } = useSpeech();

  const pointerStart = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const dragRef = useRef({ x: 0, y: 0 });
  const busyRef = useRef(false);

  const currentLevel = levels[levelIdx];
  const currentCard = currentLevel.items[cardIdx];

  // Reset image loader on card change; handle already-cached images cleanly
  useEffect(() => {
    if (!currentCard.imageUrl) {
      setImgLoaded(true);
      return;
    }
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [currentCard.imageUrl]);

  // Preload next & previous card images in the current level for snappy swipes
  useEffect(() => {
    const items = currentLevel.items;
    const nextUrl = items[(cardIdx + 1) % items.length]?.imageUrl;
    const prevUrl = items[(cardIdx - 1 + items.length) % items.length]?.imageUrl;
    [nextUrl, prevUrl].forEach((url) => {
      if (url) {
        const pre = new Image();
        pre.src = url;
      }
    });
  }, [currentLevel.items, cardIdx]);

  const animateTransition = useCallback(
    (dir: Exclude<FlyDirection, null>, applyChange: () => void) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setFly(dir);
      setTimeout(() => {
        applyChange();
        setFlipped(false);
        setDrag({ x: 0, y: 0 });
        dragRef.current = { x: 0, y: 0 };
        setFly(null);
        busyRef.current = false;
      }, 210);
    },
    []
  );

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

  // Keyboard shortcuts for desktop convenience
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
    // Don't hijack button clicks (speaker, nav)
    if ((e.target as HTMLElement).closest("button, a")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerStart.current = { x: e.clientX, y: e.clientY, active: true };
    dragRef.current = { x: 0, y: 0 };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current.active || busyRef.current) return;
    const dx = e.clientX - pointerStart.current.x;
    const dy = e.clientY - pointerStart.current.y;
    // Lock visual drag along dominant axis so it feels crisp
    if (Math.abs(dy) >= Math.abs(dx)) {
      dragRef.current = { x: 0, y: dy };
      setDrag({ x: 0, y: dy });
    } else {
      dragRef.current = { x: dx, y: 0 };
      setDrag({ x: dx, y: 0 });
    }
  };

  const handlePointerUp = () => {
    if (!pointerStart.current.active) return;
    pointerStart.current.active = false;
    const { x: dx, y: dy } = dragRef.current;

    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      // Tap -> Flip card
      setDrag({ x: 0, y: 0 });
      setFlipped((f) => !f);
      return;
    }

    if (Math.abs(dy) >= Math.abs(dx)) {
      if (dy < -48) {
        goNextKanji();
      } else if (dy > 48) {
        goPrevKanji();
      } else {
        setDrag({ x: 0, y: 0 });
      }
    } else {
      if (dx < -55) {
        goNextLevel();
      } else if (dx > 55) {
        goPrevLevel();
      } else {
        setDrag({ x: 0, y: 0 });
      }
    }
  };

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    speak(speechText(currentCard.kunyomi));
  };

  // Compute transform for drag / fly-out
  let outerTransform = `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${drag.x * 0.03}deg)`;
  let outerOpacity = 1;
  if (fly === "up") {
    outerTransform = "translate3d(0, -110vh, 0) scale(0.92)";
    outerOpacity = 0;
  } else if (fly === "down") {
    outerTransform = "translate3d(0, 110vh, 0) scale(0.92)";
    outerOpacity = 0;
  } else if (fly === "left") {
    outerTransform = "translate3d(-110vw, 0, 0) rotate(-10deg)";
    outerOpacity = 0;
  } else if (fly === "right") {
    outerTransform = "translate3d(110vw, 0, 0) rotate(10deg)";
    outerOpacity = 0;
  }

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

        {/* Draggable / Swipable 3D Flip Card (3:4 mobile portrait) */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-full max-h-[72vh] aspect-[3/4] max-w-[90vw] cursor-grab active:cursor-grabbing"
          style={{
            perspective: "1200px",
            transform: outerTransform,
            opacity: outerOpacity,
            transition: pointerStart.current.active
              ? "none"
              : "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease",
          }}
        >
          <div
            className="relative w-full h-full"
            style={{
              transformStyle: "preserve-3d",
              transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
              transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {/* ── FRONT: IMAGE ONLY + SPEAKER BUTTON ── */}
            <div
              className="absolute inset-0 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white/80 bg-white flex items-center justify-center"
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
                    key={currentCard.imageUrl}
                    src={currentCard.imageUrl}
                    alt={currentCard.kanji}
                    draggable={false}
                    onLoad={() => setImgLoaded(true)}
                    onError={() => setImgLoaded(true)}
                    className={`w-full h-full object-cover pointer-events-none transition-opacity duration-200 ${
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
