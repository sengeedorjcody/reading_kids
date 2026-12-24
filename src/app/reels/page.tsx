"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import type { IReel } from "@/lib/db/models/Reel";
import { parseFacebookReelUrl } from "@/lib/reels/parseFacebookReelUrl";
import { REEL_CATEGORIES, REEL_CATEGORY_BY_ID } from "@/constants/reelCategories";
import FacebookReelPlayer, { prefetchReelStream } from "@/components/reels/FacebookReelPlayer";

const SWIPE_DISTANCE_THRESHOLD = 65;
const FLICK_DISTANCE_THRESHOLD = 28;
const FLICK_TIME_THRESHOLD_MS = 220;
const WHEEL_LOCK_MS = 480;
const AUTOPLAY_NEXT_KEY = "reels-autoplay-next";
const GRID_PAGE_SIZE = 42;

export default function ReelsPage() {
  const { data: session } = useSession();
  const isAdmin = Boolean(session?.user && (session.user as { isAdmin?: boolean }).isAdmin);

  const [reels, setReels] = useState<IReel[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedChannel, setSelectedChannel] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(GRID_PAGE_SIZE);

  // null = Reels Grid view; number = Full-screen swipe player index inside filteredReels
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [preferredMuted] = useState(false);
  const [autoPlayNext, setAutoPlayNext] = useState(false);

  // Drag / swipe state
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ y: number; time: number; pointerId: number } | null>(null);
  const didDragRef = useRef(false);
  const wheelLockRef = useRef<number>(0);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingReel, setEditingReel] = useState<IReel | null>(null);

  // Add form state
  const [urlInput, setUrlInput] = useState("");
  const [titleInput, setTitleInput] = useState("");
  const [channelInput, setChannelInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Edit form state
  const [editTitle, setEditTitle] = useState("");
  const [editChannel, setEditChannel] = useState("");
  const [editCategory, setEditCategory] = useState("other");
  const [savingEdit, setSavingEdit] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  }, []);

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

  // Load reels from API
  const fetchReels = useCallback(async () => {
    try {
      const res = await fetch("/api/reels", { cache: "no-store" });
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

  // Unique channels sorted by count desc (for channel filter pills + datalist)
  const channelsList = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of reels) {
      const ch = (r.channel ?? "").trim();
      if (!ch) continue;
      if (selectedCategory !== "all" && (r.category || "other") !== selectedCategory) continue;
      counts.set(ch, (counts.get(ch) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [reels, selectedCategory]);

  const allChannelNames = useMemo(() => {
    const set = new Set<string>();
    for (const r of reels) {
      const ch = (r.channel ?? "").trim();
      if (ch) set.add(ch);
    }
    return Array.from(set).sort();
  }, [reels]);

  // Category counts (respecting currently selected channel)
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    let total = 0;
    for (const r of reels) {
      if (selectedChannel !== "all" && (r.channel ?? "").trim() !== selectedChannel) continue;
      const cat = r.category || "other";
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
      total++;
    }
    return { counts, total };
  }, [reels, selectedChannel]);

  // Filtered reels for both Grid & Swipe Player
  const filteredReels = useMemo(() => {
    return reels.filter((r) => {
      if (selectedCategory !== "all" && (r.category || "other") !== selectedCategory) {
        return false;
      }
      if (selectedChannel !== "all" && (r.channel ?? "").trim() !== selectedChannel) {
        return false;
      }
      return true;
    });
  }, [reels, selectedCategory, selectedChannel]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(GRID_PAGE_SIZE);
  }, [selectedCategory, selectedChannel]);

  // Clamp activeIndex whenever filteredReels changes
  useEffect(() => {
    if (activeIndex !== null) {
      if (filteredReels.length === 0) {
        setActiveIndex(null);
      } else if (activeIndex >= filteredReels.length) {
        setActiveIndex(filteredReels.length - 1);
      }
    }
  }, [filteredReels.length, activeIndex]);

  // Prefetch next & previous reel MP4 streams while in player mode
  useEffect(() => {
    if (activeIndex === null) return;
    const nextReel = filteredReels[activeIndex + 1];
    if (nextReel) prefetchReelStream(nextReel.url);
    const prevReel = filteredReels[activeIndex - 1];
    if (prevReel) prefetchReelStream(prevReel.url);
  }, [filteredReels, activeIndex]);

  const goNext = useCallback(() => {
    setActiveIndex((i) => {
      if (i === null) return null;
      return Math.min(i + 1, Math.max(filteredReels.length - 1, 0));
    });
  }, [filteredReels.length]);

  const handleAutoAdvance = useCallback(() => {
    if (filteredReels.length <= 1) return;
    setActiveIndex((i) => {
      if (i === null) return null;
      return i + 1 < filteredReels.length ? i + 1 : 0;
    });
  }, [filteredReels.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((i) => {
      if (i === null) return null;
      return Math.max(i - 1, 0);
    });
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showAddModal || editingReel) {
        if (e.key === "Escape") {
          setShowAddModal(false);
          setEditingReel(null);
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
  }, [activeIndex, goNext, goPrev, showAddModal, editingReel]);

  // Mouse wheel / trackpad vertical swipe (player mode only)
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (activeIndex === null || showAddModal || editingReel || filteredReels.length <= 1) return;
      const now = Date.now();
      if (now - wheelLockRef.current < WHEEL_LOCK_MS) return;
      if (Math.abs(e.deltaY) < 28) return;

      wheelLockRef.current = now;
      if (e.deltaY > 0) goNext();
      else goPrev();
    },
    [activeIndex, goNext, goPrev, filteredReels.length, showAddModal, editingReel]
  );

  // Pointer drag handlers for vertical swipe anywhere in player mode
  const onSwipePointerDown = (e: React.PointerEvent) => {
    if (activeIndex === null) return;
    if ((e.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    if (filteredReels.length <= 1) return;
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
    if (
      (activeIndex === 0 && dy > 0) ||
      (activeIndex === filteredReels.length - 1 && dy < 0)
    ) {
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
        if (dy < 0 && activeIndex < filteredReels.length - 1) {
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
        body: JSON.stringify({
          url: urlInput,
          title: titleInput,
          channel: channelInput,
          category: categoryInput,
        }),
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
      setChannelInput("");
      setCategoryInput("");
      setShowAddModal(false);
    } catch {
      setFormError("Сүлжээний алдаа гарлаа");
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (reel: IReel) => {
    setEditingReel(reel);
    setEditTitle(reel.title ?? "");
    setEditChannel(reel.channel ?? "");
    setEditCategory(reel.category || "other");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReel) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/reels/${editingReel._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          channel: editChannel.trim(),
          category: editCategory,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const updated: IReel = await res.json();
      setReels((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
      setEditingReel(null);
      showToast("Хадгалагдлаа ✓");
    } catch {
      showToast("Хадгалахад алдаа гарлаа");
    } finally {
      setSavingEdit(false);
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

  const activeReel = activeIndex !== null ? filteredReels[activeIndex] ?? null : null;
  const visibleReels = filteredReels.slice(0, visibleCount);
  const hasMore = visibleCount < filteredReels.length;

  return (
    <div className="min-h-screen bg-[#18191a] text-white">
      {/* ══════════════════════════════════════════════════
          VIEW 1: REELS THUMBNAIL GRID (Initial Screen)
         ══════════════════════════════════════════════════ */}
      {activeIndex === null && (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-16">
          {/* Header */}
          <header className="sticky top-0 z-30 -mx-3 sm:-mx-6 px-3 sm:px-6 pt-3 pb-2.5 bg-[#18191a]/95 backdrop-blur-md border-b border-white/10 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Link
                  href="/"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 flex items-center justify-center text-lg active:scale-90 transition-all"
                  aria-label="Home"
                >
                  ←
                </Link>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight">Reels</h1>
                  {filteredReels.length > 0 && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/75">
                      {filteredReels.length}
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
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white text-sm font-black shadow-lg shadow-rose-500/25 active:scale-95 transition-transform"
                >
                  <span className="text-base leading-none">＋</span>
                  <span>Reel нэмэх</span>
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            {!loading && reels.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-black transition-all active:scale-95 ${
                    selectedCategory === "all"
                      ? "bg-white text-black shadow"
                      : "bg-white/10 text-white/75 hover:bg-white/15"
                  }`}
                >
                  Бүгд ({categoryCounts.total})
                </button>

                {REEL_CATEGORIES.map((cat) => {
                  const count = categoryCounts.counts.get(cat.id) ?? 0;
                  if (count === 0 && selectedCategory !== cat.id) return null;
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all active:scale-95 ${
                        active
                          ? `bg-gradient-to-r ${cat.color} text-white shadow`
                          : "bg-white/10 text-white/75 hover:bg-white/15"
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.label}</span>
                      <span className="opacity-75">({count})</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Channel Filter Pills */}
            {!loading && channelsList.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                <span className="text-[11px] font-bold text-white/40 shrink-0 mr-1">
                  📺 Channel:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedChannel("all")}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold transition-all active:scale-95 border ${
                    selectedChannel === "all"
                      ? "bg-fuchsia-500/25 border-fuchsia-400/60 text-fuchsia-200"
                      : "bg-white/5 border-white/10 text-white/65 hover:bg-white/10"
                  }`}
                >
                  Бүгд
                </button>
                {channelsList.map((ch) => {
                  const active = selectedChannel === ch.name;
                  return (
                    <button
                      key={ch.name}
                      type="button"
                      onClick={() => setSelectedChannel(active ? "all" : ch.name)}
                      className={`shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all active:scale-95 border ${
                        active
                          ? "bg-fuchsia-500/25 border-fuchsia-400/60 text-fuchsia-200"
                          : "bg-white/5 border-white/10 text-white/65 hover:bg-white/10"
                      }`}
                    >
                      <span className="max-w-[180px] truncate">{ch.name}</span>
                      <span className="text-[10px] opacity-70">({ch.count})</span>
                    </button>
                  );
                })}
              </div>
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
          ) : filteredReels.length === 0 ? (
            <div className="min-h-[45dvh] flex flex-col items-center justify-center text-white/50 gap-3">
              <span className="text-4xl">🔍</span>
              <p className="text-sm font-bold">Энэ шүүлтүүрт тохирох Reel олдсонгүй</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedChannel("all");
                }}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
              >
                Шүүлтүүр цэвэрлэх
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-2.5 sm:gap-3 pt-4">
                {visibleReels.map((reel, idx) => (
                  <ReelGridCard
                    key={reel._id}
                    reel={reel}
                    index={idx}
                    isAdmin={isAdmin}
                    onOpen={() => setActiveIndex(idx)}
                    onEdit={() => openEditModal(reel)}
                    onDelete={() => {
                      if (window.confirm("Энэ Reel-ийг устгах уу?")) {
                        handleDeleteReel(reel._id);
                      }
                    }}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="flex justify-center pt-8">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + GRID_PAGE_SIZE)}
                    className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-black text-white active:scale-95 transition-all"
                  >
                    Цааш үзэх ({filteredReels.length - visibleCount} үлдсэн)
                  </button>
                </div>
              )}
            </>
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
                {filteredReels.length > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/15 text-white/90">
                    {activeIndex + 1} / {filteredReels.length}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                type="button"
                onClick={toggleAutoPlayNext}
                aria-label={autoPlayNext ? "Auto Play On" : "Auto Play Off"}
                title={autoPlayNext ? "Auto Play асаалттай" : "Auto Play унтраалттай"}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full backdrop-blur-md border text-xs font-black shadow-lg active:scale-95 transition-all ${
                  autoPlayNext
                    ? "bg-gradient-to-r from-fuchsia-500 to-rose-500 border-fuchsia-300/70 text-white shadow-rose-500/35"
                    : "bg-white/10 border-white/20 text-white/80 hover:bg-white/15"
                }`}
              >
                <span className="text-sm leading-none">⏭️</span>
                <span>{autoPlayNext ? "AUTO ON" : "Auto"}</span>
              </button>

              {isAdmin && activeReel && (
                <button
                  type="button"
                  onClick={() => openEditModal(activeReel)}
                  aria-label="Edit Reel"
                  title="Ангилал / Channel засах"
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 flex items-center justify-center text-sm shadow-lg active:scale-90 transition-all"
                >
                  ✏️
                </button>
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
                  className="w-9 h-9 rounded-full bg-rose-500/25 hover:bg-rose-500/40 backdrop-blur-md border border-rose-400/40 flex items-center justify-center text-sm shadow-lg active:scale-90 transition-all"
                >
                  🗑️
                </button>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setFormError("");
                    setShowAddModal(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white text-sm font-black shadow-lg shadow-rose-500/30 active:scale-95 transition-transform"
                >
                  <span className="text-base leading-none">＋</span>
                  <span className="hidden sm:inline">Reel нэмэх</span>
                </button>
              )}
            </div>
          </header>

          {/* Vertical Swipe Track */}
          <div className="relative h-full w-full overflow-hidden">
            {filteredReels.map((reel, idx) => {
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
                        autoAdvance={autoPlayNext && filteredReels.length > 1}
                        onEnded={handleAutoAdvance}
                      />
                    ) : (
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

          {/* Bottom Info Pill */}
          {activeReel && (
            <div className="absolute bottom-3 left-4 right-4 z-20 pointer-events-none flex items-end justify-between">
              <div className="bg-black/55 backdrop-blur-md border border-white/10 rounded-2xl px-3.5 py-2 max-w-[300px] space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {activeReel.category && REEL_CATEGORY_BY_ID.has(activeReel.category) && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white/15 text-white">
                      {REEL_CATEGORY_BY_ID.get(activeReel.category)!.icon}{" "}
                      {REEL_CATEGORY_BY_ID.get(activeReel.category)!.label}
                    </span>
                  )}
                  {activeReel.channel && (
                    <span className="text-[11px] font-bold text-fuchsia-300 truncate max-w-[180px]">
                      {activeReel.channel}
                    </span>
                  )}
                </div>
                {activeReel.title && (
                  <p className="text-xs font-bold text-white truncate">{activeReel.title}</p>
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

      {/* ── Add Reel Modal (Admin) ── */}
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

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">
                    Ангилал
                  </label>
                  <select
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    className="w-full rounded-2xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-fuchsia-500"
                  >
                    <option value="">✨ Auto таних</option>
                    {REEL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon} {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">
                    Channel (хоосон = Auto)
                  </label>
                  <input
                    type="text"
                    list="reel-channels-datalist"
                    value={channelInput}
                    onChange={(e) => setChannelInput(e.target.value)}
                    placeholder="Auto таних"
                    className="w-full rounded-2xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-fuchsia-500"
                  />
                </div>
              </div>

              {parsedLines.total <= 1 && (
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">
                    Нэр / Тайлбар (заавал биш)
                  </label>
                  <input
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="ж.нь 岩 / Хөгжилтэй видео"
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

      {/* ── Edit Reel Modal (Admin) ── */}
      {editingReel && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setEditingReel(null)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#161826] border border-white/15 p-5 pb-8 sm:pb-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-white">✏️ Reel засах</h2>
              <button
                type="button"
                onClick={() => setEditingReel(null)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">Ангилал</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full rounded-2xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-500"
                >
                  {REEL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.icon} {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">Channel</label>
                <input
                  type="text"
                  list="reel-channels-datalist"
                  value={editChannel}
                  onChange={(e) => setEditChannel(e.target.value)}
                  placeholder="Channel нэр"
                  className="w-full rounded-2xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-fuchsia-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">Нэр / Тайлбар</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Нэр"
                  className="w-full rounded-2xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-fuchsia-500"
                />
              </div>

              <button
                type="submit"
                disabled={savingEdit}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white font-black text-sm shadow-lg shadow-rose-500/25 active:scale-[0.98] transition-transform disabled:opacity-40"
              >
                {savingEdit ? "Хадгалж байна..." : "Хадгалах"}
              </button>
            </form>
          </div>
        </div>
      )}

      <datalist id="reel-channels-datalist">
        {allChannelNames.map((ch) => (
          <option key={ch} value={ch} />
        ))}
      </datalist>
    </div>
  );
}

function ReelGridCard({
  reel,
  index,
  isAdmin,
  onOpen,
  onEdit,
  onDelete,
}: {
  reel: IReel;
  index: number;
  isAdmin: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const catMeta = reel.category ? REEL_CATEGORY_BY_ID.get(reel.category) : undefined;

  return (
    <div className="group relative aspect-[9/16] w-full rounded-xl overflow-hidden bg-neutral-900 border border-white/10 shadow-md hover:border-white/25 transition-all">
      <button
        type="button"
        onClick={onOpen}
        className="w-full h-full text-left active:scale-[0.97] transition-transform focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
      >
        {!loaded && !failed && (
          <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 animate-pulse" />
        )}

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

        {/* Top-left category pill */}
        {catMeta && catMeta.id !== "other" && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[10px] font-black text-white">
            {catMeta.icon} {catMeta.label}
          </span>
        )}

        {/* Bottom gradient + title/channel */}
        <div className="absolute inset-x-0 bottom-0 pt-10 pb-2 px-2.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
          <div className="flex items-center gap-1 min-w-0">
            <span className="text-[10px] text-white/90 leading-none">▶</span>
            <span className="text-[11px] font-bold text-white/95 truncate drop-shadow">
              {reel.title || reel.channel || `#${index + 1}`}
            </span>
          </div>
          {reel.title && reel.channel && (
            <p className="text-[9px] text-white/65 truncate pl-3 mt-0.5">{reel.channel}</p>
          )}
        </div>
      </button>

      {isAdmin && (
        <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            aria-label="Edit Reel"
            title="Засах"
            className="w-7 h-7 rounded-full bg-black/65 hover:bg-fuchsia-600/90 backdrop-blur-md border border-white/20 flex items-center justify-center text-[11px] shadow-md active:scale-90 transition-all"
          >
            ✏️
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            aria-label="Delete Reel"
            title="Reel устгах"
            className="w-7 h-7 rounded-full bg-black/65 hover:bg-rose-600/90 backdrop-blur-md border border-white/20 flex items-center justify-center text-[11px] shadow-md active:scale-90 transition-all"
          >
            🗑️
          </button>
        </div>
      )}
    </div>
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
              <label className="text-xs font-bold text-white/70">Facebook Reel link</label>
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
