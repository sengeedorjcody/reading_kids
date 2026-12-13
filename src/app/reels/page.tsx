"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import type { IReel } from "@/lib/db/models/Reel";
import { parseFacebookReelUrl } from "@/lib/reels/parseFacebookReelUrl";
import FacebookReelPlayer, { prefetchReelStream } from "@/components/reels/FacebookReelPlayer";

const SWIPE_DISTANCE_THRESHOLD = 65;
const FLICK_DISTANCE_THRESHOLD = 28;
const FLICK_TIME_THRESHOLD_MS = 220;
const WHEEL_LOCK_MS = 480;
const AUTOPLAY_NEXT_KEY = "reels-autoplay-next";

export default function ReelsPage() {
  const { data: session } = useSession();
  const isAdmin = Boolean(session?.user && (session.user as { isAdmin?: boolean }).isAdmin);

  const [reels, setReels] = useState<IReel[]>([]);
  const [loading, setLoading] = useState(true);
  // null = Reels Grid view (initial); number = Full-screen swipe player at that index
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [preferredMuted, setPreferredMuted] = useState(false);
  const [actualMuted, setActualMuted] = useState(false);
  const [autoPlayNext, setAutoPlayNext] = useState(false);

  useEffect(() => {
    try {
      setAutoPlayNext(localStorage.getItem(AUTOPLAY_NEXT_KEY) === "true");
    } catch {}
  }, []);

  const toggleAutoPlayNext = () => {
    setAutoPlayNext((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(AUTOPLAY_NEXT_KEY, String(next));
      } catch {}
      showToast(
        next
          ? "Auto Play: Асаалаа — дуусахад дараагийн Reel рүү шилжинэ"
          : "Auto Play: Унтраалаа — давтаж тоглоно"
      );
      return next;
    });
  };

  // Drag / swipe state
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ y: number; time: number; pointerId: number } | null>(null);
  const didDragRef = useRef(false);
  const wheelLockRef = useRef<number>(0);

  // Modals / drawers
  const [showAddModal, setShowAddModal] = useState(false);
  const [showListDrawer, setShowListDrawer] = useState(false);

  // Add form state
  const [urlInput, setUrlInput] = useState("");
  const [titleInput, setTitleInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  }, []);

  // Load reels from API
  const fetchReels = useCallback(async () => {
    try {
      const res = await fetch("/api/reels");
      const data = await res.json();
      if (Array.isArray(data)) {
        setReels(data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReels();
  }, [fetchReels]);

  // Clamp activeIndex whenever reels length changes
  useEffect(() => {
    if (activeIndex !== null) {
      if (reels.length === 0) {
        setActiveIndex(null);
      } else if (activeIndex >= reels.length) {
        setActiveIndex(reels.length - 1);
      }
    }
  }, [reels.length, activeIndex]);

  // Prefetch next & previous reel MP4 streams while in player mode
  useEffect(() => {
    if (activeIndex === null) return;
    const nextReel = reels[activeIndex + 1];
    if (nextReel) prefetchReelStream(nextReel.url);
    const prevReel = reels[activeIndex - 1];
    if (prevReel) prefetchReelStream(prevReel.url);
  }, [reels, activeIndex]);

  const goNext = useCallback(() => {
    setActiveIndex((i) => {
      if (i === null) return null;
      return Math.min(i + 1, Math.max(reels.length - 1, 0));
    });
  }, [reels.length]);

  const handleAutoAdvance = useCallback(() => {
    if (reels.length <= 1) return;
    setActiveIndex((i) => {
      if (i === null) return null;
      return i + 1 < reels.length ? i + 1 : 0;
    });
  }, [reels.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((i) => {
      if (i === null) return null;
      return Math.max(i - 1, 0);
    });
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showAddModal || showListDrawer) {
        if (e.key === "Escape") {
          setShowAddModal(false);
          setShowListDrawer(false);
        }
        return;
      }
      if (activeIndex === null) return;
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowDown" || e.key === "j" || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowUp" || e.key === "k" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, goNext, goPrev, showAddModal, showListDrawer]);

  // Mouse wheel / trackpad vertical swipe (player mode only)
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (activeIndex === null || showAddModal || showListDrawer || reels.length <= 1) return;
      const now = Date.now();
      if (now - wheelLockRef.current < WHEEL_LOCK_MS) return;
      if (Math.abs(e.deltaY) < 28) return;

      wheelLockRef.current = now;
      if (e.deltaY > 0) goNext();
      else goPrev();
    },
    [activeIndex, goNext, goPrev, reels.length, showAddModal, showListDrawer]
  );

  // Pointer drag handlers for vertical swipe anywhere in player mode
  const onSwipePointerDown = (e: React.PointerEvent) => {
    if (activeIndex === null) return;
    if ((e.target as HTMLElement).closest("button, a, input, textarea")) return;
    if (reels.length <= 1) return;
    dragStartRef.current = { y: e.clientY, time: Date.now(), pointerId: e.pointerId };
    didDragRef.current = false;
    setDragOffsetY(0);
  };

  const onSwipePointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current || activeIndex === null) return;
    let dy = e.clientY - dragStartRef.current.y;
    if (!didDragRef.current && Math.abs(dy) > 10) {
      didDragRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(dragStartRef.current.pointerId);
      } catch {}
    }
    if (!didDragRef.current) return;
    // Rubber-band resistance at boundaries
    if ((activeIndex === 0 && dy > 0) || (activeIndex === reels.length - 1 && dy < 0)) {
      dy *= 0.3;
    }
    setDragOffsetY(dy);
  };

  const finishSwipe = (e: React.PointerEvent) => {
    if (!dragStartRef.current || activeIndex === null) return;
    const dy = e.clientY - dragStartRef.current.y;
    const dt = Date.now() - dragStartRef.current.time;
    const wasDrag = didDragRef.current;

    if (wasDrag) {
      const isFlick = dt < FLICK_TIME_THRESHOLD_MS && Math.abs(dy) > FLICK_DISTANCE_THRESHOLD;
      const passedThreshold = Math.abs(dy) > SWIPE_DISTANCE_THRESHOLD;

      if (passedThreshold || isFlick) {
        if (dy < 0 && activeIndex < reels.length - 1) {
          setActiveIndex((i) => (i === null ? null : i + 1));
        } else if (dy > 0 && activeIndex > 0) {
          setActiveIndex((i) => (i === null ? null : i - 1));
        }
      }
      setTimeout(() => setIsDragging(false), 80);
    } else {
      setIsDragging(false);
    }

    dragStartRef.current = null;
    didDragRef.current = false;
    setDragOffsetY(0);
  };

  // Live preview of parsed URLs in the Add modal
  const parsedLines = useMemo(() => {
    const lines = urlInput
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const valid = lines.map((l) => parseFacebookReelUrl(l)).filter(Boolean);
    return { total: lines.length, validCount: valid.length };
  }, [urlInput]);

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrlInput((prev) => (prev.trim() ? `${prev.trim()}\n${text.trim()}` : text.trim()));
        setFormError("");
      }
    } catch {
      setFormError("Clipboard унших эрхгүй байна — гараар Paste хийнэ үү");
    }
  };

  const handleAddReels = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      setFormError("Facebook Reel link оруулна уу");
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      const res = await fetch("/api/reels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput, title: titleInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Алдаа гарлаа");
        setSubmitting(false);
        return;
      }

      const newlyCreated: IReel[] = data.created ?? [];
      const existingReels: IReel[] = data.existing ?? [];

      if (newlyCreated.length > 0) {
        setReels((prev) => {
          const existingIds = new Set(prev.map((r) => r._id));
          const uniqueNew = newlyCreated.filter((r) => !existingIds.has(r._id));
          return [...uniqueNew, ...prev];
        });
        if (activeIndex !== null) setActiveIndex(0);
        showToast(
          newlyCreated.length === 1
            ? "Reel амжилттай нэмэгдлээ!"
            : `${newlyCreated.length} Reel нэмэгдлээ!`
        );
      } else if (existingReels.length > 0) {
        showToast("Энэ Reel аль хэдийн нэмэгдсэн байна");
      }

      setUrlInput("");
      setTitleInput("");
      setShowAddModal(false);
    } catch {
      setFormError("Сүлжээний алдаа гарлаа");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReel = async (id: string) => {
    try {
      await fetch(`/api/reels/${id}`, { method: "DELETE" });
      setReels((prev) => prev.filter((r) => r._id !== id));
      showToast("Reel устгагдлаа");
    } catch {
      showToast("Устгахад алдаа гарлаа");
    }
  };

  const activeReel = activeIndex !== null ? reels[activeIndex] ?? null : null;

  return (
    <div className="min-h-screen bg-[#18191a] text-white">
      {/* ══════════════════════════════════════════════════
          VIEW 1: REELS THUMBNAIL GRID (Initial Screen)
         ══════════════════════════════════════════════════ */}
      {activeIndex === null && (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-12">
          {/* Header */}
          <header className="sticky top-0 z-30 -mx-3 sm:-mx-6 px-3 sm:px-6 py-3.5 bg-[#18191a]/90 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 flex items-center justify-center text-lg active:scale-90 transition-all"
                aria-label="Home"
              >
                ←
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight">Reels</h1>
                  {reels.length > 0 && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/75">
                      {reels.length}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setFormError("");
                  setShowAddModal(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white text-sm font-black shadow-lg shadow-rose-500/25 active:scale-95 transition-transform"
              >
                <span className="text-base leading-none">＋</span>
                <span>Reel нэмэх</span>
              </button>
            )}
          </header>

          {/* Grid Body */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-2.5 sm:gap-3 pt-4">
              {Array.from({ length: 14 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[9/16] rounded-xl bg-white/5 animate-pulse border border-white/5"
                />
              ))}
            </div>
          ) : reels.length === 0 ? (
            isAdmin ? (
              <EmptyReelsState
                urlInput={urlInput}
                titleInput={titleInput}
                setUrlInput={setUrlInput}
                setTitleInput={setTitleInput}
                parsedLines={parsedLines}
                formError={formError}
                submitting={submitting}
                onPaste={handlePasteFromClipboard}
                onSubmit={handleAddReels}
              />
            ) : (
              <div className="min-h-[60dvh] flex flex-col items-center justify-center text-white/50 gap-2">
                <span className="text-4xl">🎞️</span>
                <p className="text-sm font-bold">Одоогоор Reel байхгүй байна</p>
              </div>
            )
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-2.5 sm:gap-3 pt-4">
              {reels.map((reel, idx) => (
                <ReelGridCard
                  key={reel._id}
                  reel={reel}
                  index={idx}
                  onOpen={() => setActiveIndex(idx)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          VIEW 2: FULL-SCREEN SWIPE REELS PLAYER
         ══════════════════════════════════════════════════ */}
      {activeIndex !== null && (
        <div
          className="fixed inset-0 z-40 h-[100dvh] w-full bg-black text-white overflow-hidden select-none"
          onWheel={handleWheel}
          onPointerDown={onSwipePointerDown}
          onPointerMove={onSwipePointerMove}
          onPointerUp={finishSwipe}
          onPointerCancel={finishSwipe}
          style={{ touchAction: "none" }}
        >
          {/* Top Overlay Bar */}
          <header className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 pt-3 pb-6 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none">
            <div className="flex items-center gap-2.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/15 flex items-center justify-center text-lg active:scale-90 transition-transform"
                aria-label="Back to Reels grid"
              >
                ←
              </button>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-tight">Reels</h1>
                {reels.length > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/15 text-white/90">
                    {activeIndex + 1} / {reels.length}
                  </span>
                )}
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setFormError("");
                  setShowAddModal(true);
                }}
                className="pointer-events-auto flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white text-sm font-black shadow-lg shadow-rose-500/30 active:scale-95 transition-transform"
              >
                <span className="text-base leading-none">＋</span>
                <span>Reel нэмэх</span>
              </button>
            )}
          </header>

          {/* Vertical Swipe Track */}
          <div className="relative h-full w-full overflow-hidden">
            {reels.map((reel, idx) => {
              if (Math.abs(idx - activeIndex) > 1) return null;

              const offsetPct = (idx - activeIndex) * 100;
              const isActive = idx === activeIndex;

              return (
                <div
                  key={reel._id}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    transform: `translate3d(0, calc(${offsetPct}% + ${dragOffsetY}px), 0)`,
                    transition: isDragging
                      ? "none"
                      : "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
                    willChange: "transform",
                  }}
                >
                  {/* 9:16 Vertical Reel Frame */}
                  <div className="relative w-[min(100vw-24px,430px,calc((100dvh-124px)*9/16))] aspect-[9/16] rounded-3xl overflow-hidden bg-neutral-950 shadow-2xl border border-white/10 flex items-center justify-center">
                    {isActive ? (
                      <FacebookReelPlayer
                        key={reel._id}
                        reelId={reel._id}
                        url={reel.url}
                        title={reel.title}
                        preferredMuted={preferredMuted}
                        isDragging={isDragging}
                        autoAdvance={autoPlayNext && reels.length > 1}
                        onEnded={handleAutoAdvance}
                        onMutedStateChange={setActualMuted}
                      />
                    ) : (
                      // Show the neighbor's thumbnail while dragging!
                      <div className="relative w-full h-full bg-neutral-950">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/api/reels/thumbnail?url=${encodeURIComponent(reel.url)}`}
                          alt=""
                          className="w-full h-full object-cover opacity-80"
                          draggable={false}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Action Rail */}
          <div className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-3 py-8 pl-3 pr-1">
            <button
              type="button"
              onClick={goPrev}
              disabled={activeIndex === 0}
              aria-label="Previous Reel"
              className="w-12 h-12 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-xl shadow-lg active:scale-90 transition-all disabled:opacity-25"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={activeIndex >= reels.length - 1}
              aria-label="Next Reel"
              className="w-12 h-12 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-xl shadow-lg active:scale-90 transition-all disabled:opacity-25"
            >
              ↓
            </button>

            <div className="h-px w-6 bg-white/15 my-0.5" />

            <button
              type="button"
              onClick={() => {
                const nextMuted = !actualMuted;
                setPreferredMuted(nextMuted);
                setActualMuted(nextMuted);
              }}
              aria-label={actualMuted ? "Unmute" : "Mute"}
              title={actualMuted ? "Дуу нээх" : "Дуу хаах"}
              className="w-12 h-12 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-lg shadow-lg active:scale-90 transition-all"
            >
              {actualMuted ? "🔇" : "🔊"}
            </button>

            <button
              type="button"
              onClick={toggleAutoPlayNext}
              aria-label={autoPlayNext ? "Auto Play On" : "Auto Play Off"}
              title={autoPlayNext ? "Auto Play асаалттай" : "Auto Play унтраалттай"}
              className={`w-12 h-12 rounded-full backdrop-blur-md border flex flex-col items-center justify-center shadow-lg active:scale-90 transition-all ${
                autoPlayNext
                  ? "bg-gradient-to-br from-fuchsia-500 to-rose-500 border-fuchsia-300/70 text-white shadow-rose-500/35"
                  : "bg-black/55 border-white/20 text-white/75"
              }`}
            >
              <span className="text-sm leading-none">⏭️</span>
              <span className="text-[9px] font-black mt-0.5 leading-none">
                {autoPlayNext ? "AUTO" : "Auto"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowListDrawer(true)}
              aria-label="Reels list"
              className="w-12 h-12 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center shadow-lg active:scale-90 transition-all"
            >
              <span className="text-base leading-none">📋</span>
              <span className="text-[10px] font-bold text-white/80 mt-0.5">
                {reels.length}
              </span>
            </button>

            {activeReel && (
              <a
                href={activeReel.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open on Facebook"
                className="w-12 h-12 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-base shadow-lg active:scale-90 transition-all"
                title="Facebook дээр нээх"
              >
                ↗️
              </a>
            )}

            {isAdmin && activeReel && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Энэ Reel-ийг устгах уу?")) {
                    handleDeleteReel(activeReel._id);
                  }
                }}
                aria-label="Delete Reel"
                title="Reel устгах"
                className="w-12 h-12 rounded-full bg-rose-500/25 hover:bg-rose-500/40 backdrop-blur-md border border-rose-400/40 flex items-center justify-center text-base shadow-lg active:scale-90 transition-all"
              >
                🗑️
              </button>
            )}
          </div>

          {/* Bottom Info Pill */}
          {activeReel && (
            <div className="absolute bottom-3 left-4 right-20 z-20 pointer-events-none flex items-end justify-between">
              <div className="bg-black/50 backdrop-blur-md border border-white/10 rounded-2xl px-3.5 py-2 max-w-[260px]">
                <p className="text-xs font-bold text-white truncate">
                  {activeReel.title || `Reel #${activeIndex + 1}`}
                </p>
                {reels.length > 1 && (
                  <p className="text-[10px] text-white/55 mt-0.5">
                    Дээш/доош swipe эсвэл ↑↓ товчоор солино уу
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Toast Notification ── */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-white text-black text-xs font-black shadow-xl">
          {toast}
        </div>
      )}

      {/* ── Add Reel Modal ── */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#161826] border border-white/15 p-5 pb-8 sm:pb-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <span>🎞️</span> Facebook Reel нэмэх
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddReels} className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-white/70">
                    Facebook Reel link (олон link мөр бүрт оруулж болно)
                  </label>
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-pink-300 active:scale-95"
                  >
                    📋 Paste
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    setFormError("");
                  }}
                  placeholder="facebook.com/reel/1870957804146526/?s=single_unit"
                  className="w-full rounded-2xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-fuchsia-500 resize-none"
                  autoFocus
                />
                {parsedLines.total > 0 && (
                  <p
                    className={`text-xs font-bold mt-1.5 ${
                      parsedLines.validCount > 0 ? "text-emerald-400" : "text-amber-400"
                    }`}
                  >
                    {parsedLines.validCount > 0
                      ? `✓ ${parsedLines.validCount} зөв Facebook Reel link олдлоо`
                      : "Facebook Reel link формат таарахгүй байна"}
                  </p>
                )}
              </div>

              {parsedLines.total <= 1 && (
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1.5">
                    Нэр / Тайлбар (заавал биш)
                  </label>
                  <input
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="ж.нь Хөгжилтэй видео"
                    className="w-full rounded-2xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-fuchsia-500"
                  />
                </div>
              )}

              {formError && (
                <p className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !urlInput.trim()}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white font-black text-sm shadow-lg shadow-rose-500/25 active:scale-[0.98] transition-transform disabled:opacity-40"
              >
                {submitting ? "Нэмж байна..." : "Нэмэх"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Reels List / Manage Drawer ── */}
      {showListDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setShowListDrawer(false)}
        >
          <div
            className="w-full sm:max-w-md max-h-[75dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#161826] border border-white/15 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-black text-white">
                Бүх Reels ({reels.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowListDrawer(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {reels.map((r, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <div
                    key={r._id}
                    className={`flex items-center gap-3 p-3 rounded-2xl border transition-colors ${
                      isCurrent
                        ? "bg-fuchsia-500/20 border-fuchsia-500/50"
                        : "bg-white/5 border-white/10 hover:bg-white/10"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        setShowListDrawer(false);
                      }}
                      className="flex-1 text-left min-w-0"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-white/40 w-5">
                          #{idx + 1}
                        </span>
                        <span className="text-sm font-bold text-white truncate">
                          {r.title || `Reel #${r.reelId}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-white/45 truncate pl-7 mt-0.5">
                        {r.url}
                      </p>
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("Энэ Reel-ийг устгах уу?")) {
                            handleDeleteReel(r._id);
                          }
                        }}
                        className="w-9 h-9 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 flex items-center justify-center text-sm shrink-0 active:scale-90"
                        aria-label="Delete reel"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ReelGridCard({
  reel,
  index,
  onOpen,
}: {
  reel: IReel;
  index: number;
  onOpen: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative aspect-[9/16] w-full rounded-xl overflow-hidden bg-neutral-900 border border-white/10 text-left shadow-md hover:border-white/25 active:scale-[0.97] transition-all focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
    >
      {/* Loading shimmer */}
      {!loaded && !failed && (
        <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 animate-pulse" />
      )}

      {/* Reel Cover Thumbnail */}
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/api/reels/thumbnail?url=${encodeURIComponent(reel.url)}`}
          alt={reel.title || `Reel #${index + 1}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-fuchsia-950/60 to-neutral-900 text-white/60 p-3">
          <span className="text-3xl">🎞️</span>
          <span className="text-[11px] font-bold text-center truncate w-full">
            {reel.title || `Reel #${index + 1}`}
          </span>
        </div>
      )}

      {/* Subtle bottom gradient + play indicator */}
      <div className="absolute inset-x-0 bottom-0 pt-8 pb-2 px-2.5 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 min-w-0">
          <span className="text-[10px] text-white/90 leading-none">▶</span>
          <span className="text-[11px] font-bold text-white/90 truncate drop-shadow">
            {reel.title || `#${index + 1}`}
          </span>
        </div>
      </div>
    </button>
  );
}

function EmptyReelsState({
  urlInput,
  titleInput,
  setUrlInput,
  setTitleInput,
  parsedLines,
  formError,
  submitting,
  onPaste,
  onSubmit,
}: {
  urlInput: string;
  titleInput: string;
  setUrlInput: (v: string) => void;
  setTitleInput: (v: string) => void;
  parsedLines: { total: number; validCount: number };
  formError: string;
  submitting: boolean;
  onPaste: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <div className="min-h-[75dvh] w-full flex items-center justify-center px-2 py-8">
      <div className="w-full max-w-md rounded-3xl bg-white/5 border border-white/10 p-6 backdrop-blur-md">
        <div className="text-center mb-5">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-rose-500 flex items-center justify-center text-3xl shadow-lg shadow-rose-500/30">
            🎞️
          </div>
          <h2 className="text-xl font-black text-white">Facebook Reels</h2>
          <p className="text-xs text-white/60 mt-1">
            Facebook Reel link хуулж оруулаад Reels шиг дээш доош swipe хийж үзээрэй
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-white/70">
                Facebook Reel link
              </label>
              <button
                type="button"
                onClick={onPaste}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-pink-300 active:scale-95"
              >
                📋 Paste
              </button>
            </div>
            <textarea
              rows={3}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="facebook.com/reel/1870957804146526/?s=single_unit"
              className="w-full rounded-2xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-fuchsia-500 resize-none"
            />
            {parsedLines.total > 0 && (
              <p
                className={`text-xs font-bold mt-1.5 ${
                  parsedLines.validCount > 0 ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {parsedLines.validCount > 0
                  ? `✓ ${parsedLines.validCount} зөв Facebook Reel link олдлоо`
                  : "Facebook Reel link формат таарахгүй байна"}
              </p>
            )}
          </div>

          {parsedLines.total <= 1 && (
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="Нэр / Тайлбар (заавал биш)"
              className="w-full rounded-2xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-fuchsia-500"
            />
          )}

          {formError && (
            <p className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !urlInput.trim()}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white font-black text-sm shadow-lg shadow-rose-500/25 active:scale-[0.98] transition-transform disabled:opacity-40"
          >
            {submitting ? "Нэмж байна..." : "＋ Эхний Reel нэмэх"}
          </button>
        </form>
      </div>
    </div>
  );
}
