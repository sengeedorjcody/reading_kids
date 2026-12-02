"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useSpeech } from "@/hooks/useSpeech";

export interface KanjiBreakdownDTO {
  char: string;
  reading: string;
  meaning: string;
}

export interface LogoHotspotDTO {
  kanji: string;
  reading: string;
  romaji?: string;
  translation: string;
  explanation: string;
  breakdown?: KanjiBreakdownDTO[];
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LogoItemDTO {
  _id: string;
  slug: string;
  title: string;
  titleJapanese: string;
  category: "product" | "shop" | "clinic" | "sign" | "other";
  description?: string;
  imageUrl: string;
  imageWidth?: number;
  imageHeight?: number;
  hotspots: LogoHotspotDTO[];
  order: number;
}

const CATEGORY_META: Record<
  string,
  { label: string; icon: string; badgeClass: string }
> = {
  all: {
    label: "Бүгд",
    icon: "✨",
    badgeClass: "bg-white/10 text-white",
  },
  product: {
    label: "Бүтээгдэхүүн",
    icon: "🧴",
    badgeClass: "bg-sky-500/20 text-sky-200 border border-sky-400/30",
  },
  shop: {
    label: "Дэлгүүр / Хоол",
    icon: "🏪",
    badgeClass: "bg-amber-500/20 text-amber-200 border border-amber-400/30",
  },
  clinic: {
    label: "Эмнэлэг",
    icon: "🏥",
    badgeClass: "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30",
  },
  sign: {
    label: "Хаяг / Компани",
    icon: "🏢",
    badgeClass: "bg-violet-500/20 text-violet-200 border border-violet-400/30",
  },
  other: {
    label: "Бусад",
    icon: "🏷️",
    badgeClass: "bg-pink-500/20 text-pink-200 border border-pink-400/30",
  },
};

export default function LogoExplorer({ logos }: { logos: LogoItemDTO[] }) {
  const { speak } = useSpeech();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeLogoSlug, setActiveLogoSlug] = useState<string | null>(null);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState<number>(0);
  const [showOutlines, setShowOutlines] = useState<boolean>(true);

  const filteredLogos = useMemo(() => {
    if (selectedCategory === "all") return logos;
    return logos.filter((l) => l.category === selectedCategory);
  }, [logos, selectedCategory]);

  const activeIndex = useMemo(() => {
    if (!activeLogoSlug) return -1;
    return filteredLogos.findIndex((l) => l.slug === activeLogoSlug);
  }, [filteredLogos, activeLogoSlug]);

  const activeLogo = activeIndex >= 0 ? filteredLogos[activeIndex] : null;
  const activeHotspot =
    activeLogo && activeLogo.hotspots[activeHotspotIdx]
      ? activeLogo.hotspots[activeHotspotIdx]
      : null;

  const openLogo = (slug: string) => {
    setActiveLogoSlug(slug);
    setActiveHotspotIdx(0);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const selectHotspot = (idx: number, hotspot: LogoHotspotDTO) => {
    setActiveHotspotIdx(idx);
    speak(hotspot.reading || hotspot.kanji, "ja-JP");
  };

  const goPrev = () => {
    if (filteredLogos.length <= 1 || activeIndex < 0) return;
    const prevIdx =
      (activeIndex - 1 + filteredLogos.length) % filteredLogos.length;
    setActiveLogoSlug(filteredLogos[prevIdx].slug);
    setActiveHotspotIdx(0);
  };

  const goNext = () => {
    if (filteredLogos.length <= 1 || activeIndex < 0) return;
    const nextIdx = (activeIndex + 1) % filteredLogos.length;
    setActiveLogoSlug(filteredLogos[nextIdx].slug);
    setActiveHotspotIdx(0);
  };

  const availableCategories = useMemo(() => {
    const present = new Set(logos.map((l) => l.category));
    return ["all", ...["shop", "product", "clinic", "sign", "other"].filter((c) => present.has(c as LogoItemDTO["category"]))];
  }, [logos]);

  // ── Detail / Interactive Kanji Viewer ──
  if (activeLogo) {
    const catMeta = CATEGORY_META[activeLogo.category] ?? CATEGORY_META.other;
    return (
      <div className="min-h-screen pb-28 px-4 pt-4 md:px-6 max-w-6xl mx-auto">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <button
            type="button"
            onClick={() => setActiveLogoSlug(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/15 text-white text-sm font-bold transition active:scale-95"
          >
            <span>←</span>
            <span>Бүх лого</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOutlines((v) => !v)}
              className={`px-3 py-2 rounded-2xl text-xs font-bold transition active:scale-95 border ${
                showOutlines
                  ? "bg-amber-500/20 text-amber-200 border-amber-400/40"
                  : "bg-white/5 text-white/70 border-white/10"
              }`}
            >
              {showOutlines ? "👁️ Хүрээ: Ил" : "🙈 Хүрээ: Нууц"}
            </button>

            {filteredLogos.length > 1 && (
              <div className="flex items-center gap-1 bg-white/10 rounded-2xl p-1">
                <button
                  type="button"
                  onClick={goPrev}
                  className="w-8 h-8 rounded-xl hover:bg-white/15 text-white font-bold flex items-center justify-center active:scale-90"
                  aria-label="Өмнөх зураг"
                >
                  ◀
                </button>
                <span className="text-xs font-bold text-white/80 px-1.5 tabular-nums">
                  {activeIndex + 1} / {filteredLogos.length}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  className="w-8 h-8 rounded-xl hover:bg-white/15 text-white font-bold flex items-center justify-center active:scale-90"
                  aria-label="Дараагийн зураг"
                >
                  ▶
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Title row */}
        <div className="mb-4">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${catMeta.badgeClass}`}
            >
              <span>{catMeta.icon}</span>
              <span>{catMeta.label}</span>
            </span>
            <span className="text-amber-300/90 text-sm font-bold">
              {activeLogo.titleJapanese}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white">
            {activeLogo.title}
          </h1>
          {activeLogo.description && (
            <p className="text-white/65 text-sm mt-1">
              {activeLogo.description}
            </p>
          )}
        </div>

        {/* Main 2-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Interactive Image with Kanji Hotspots */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl p-2.5 bg-white/5 border border-white/10 shadow-2xl">
              <div className="flex items-center justify-between px-2 pb-2 text-xs text-white/60">
                <span>👆 Зураг дээрх канжи дээр дарна уу</span>
                <span className="font-bold text-amber-300">
                  {activeLogo.hotspots.length} канжи
                </span>
              </div>

              {/* Exact-fit wrapper so percentage hotspots match image pixels 1:1 */}
              <div className="relative w-full overflow-hidden rounded-2xl bg-black/40 select-none">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeLogo.imageUrl}
                  alt={activeLogo.title}
                  className="block w-full h-auto"
                  draggable={false}
                />

                {activeLogo.hotspots.map((hotspot, idx) => {
                  const isActive = idx === activeHotspotIdx;
                  return (
                    <button
                      key={`${hotspot.kanji}-${idx}`}
                      type="button"
                      onClick={() => selectHotspot(idx, hotspot)}
                      title={`${hotspot.kanji} (${hotspot.reading}) — ${hotspot.translation}`}
                      style={{
                        left: `${hotspot.x}%`,
                        top: `${hotspot.y}%`,
                        width: `${hotspot.width}%`,
                        height: `${hotspot.height}%`,
                      }}
                      className={`absolute rounded-lg transition-all duration-150 cursor-pointer focus:outline-none ${
                        isActive
                          ? "border-2 border-amber-400 bg-amber-400/25 shadow-[0_0_0_3px_rgba(251,191,36,0.35)] z-20"
                          : showOutlines
                          ? "border-2 border-dashed border-cyan-300/80 bg-cyan-400/10 hover:bg-amber-400/25 hover:border-amber-300 z-10"
                          : "border border-transparent bg-transparent hover:bg-amber-400/15 z-10"
                      }`}
                      aria-label={`${hotspot.kanji} орчуулга харах`}
                    >
                      {(showOutlines || isActive) && (
                        <span
                          className={`absolute -top-2.5 -left-2 min-w-[20px] h-5 px-1 rounded-full text-[10px] font-black flex items-center justify-center shadow ${
                            isActive
                              ? "bg-amber-400 text-gray-950 scale-110"
                              : "bg-slate-900/90 text-cyan-200 border border-cyan-300/60"
                          }`}
                        >
                          {idx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Kanji Translation, Meaning Explanation & Breakdown */}
          <div className="lg:col-span-5 space-y-4">
            {activeHotspot ? (
              <div className="rounded-3xl p-5 bg-gradient-to-br from-white/10 to-white/[0.04] border border-white/15 shadow-xl">
                {/* Kanji Header + TTS */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-1">
                      <span className="w-5 h-5 rounded-full bg-amber-400 text-gray-950 flex items-center justify-center text-[11px] font-black">
                        {activeHotspotIdx + 1}
                      </span>
                      <span>Сонгосон канжи</span>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-black text-white tracking-wide">
                      {activeHotspot.kanji}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span className="text-amber-200 font-bold text-base">
                        {activeHotspot.reading}
                      </span>
                      {activeHotspot.romaji && (
                        <span className="text-white/50 text-xs font-semibold">
                          · {activeHotspot.romaji}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      speak(
                        activeHotspot.reading || activeHotspot.kanji,
                        "ja-JP"
                      )
                    }
                    className="shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-gray-950 text-xl flex items-center justify-center shadow-lg hover:brightness-110 active:scale-90 transition"
                    aria-label="Японоор сонсох"
                    title="Японоор сонсох"
                  >
                    🔊
                  </button>
                </div>

                {/* Translation box */}
                <div className="mt-4 p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/30">
                  <div className="text-[11px] uppercase tracking-wider font-extrabold text-amber-300 mb-1">
                    Орчуулга
                  </div>
                  <div className="text-lg font-black text-white">
                    {activeHotspot.translation}
                  </div>
                </div>

                {/* Meaning Explanation */}
                <div className="mt-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="text-[11px] uppercase tracking-wider font-extrabold text-cyan-300 mb-1">
                    Утгын тайлбар
                  </div>
                  <p className="text-sm text-white/90 leading-relaxed">
                    {activeHotspot.explanation}
                  </p>
                </div>

                {/* Individual Kanji Breakdown */}
                {activeHotspot.breakdown &&
                  activeHotspot.breakdown.length > 0 && (
                    <div className="mt-4">
                      <div className="text-[11px] uppercase tracking-wider font-extrabold text-white/55 mb-2">
                        Канжи тус бүрийн утга
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {activeHotspot.breakdown.map((b, i) => (
                          <button
                            key={`${b.char}-${i}`}
                            type="button"
                            onClick={() => speak(b.char, "ja-JP")}
                            className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition active:scale-95"
                          >
                            <span className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500/40 to-purple-500/40 border border-white/15 text-white text-2xl font-black flex items-center justify-center">
                              {b.char}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-amber-200 truncate">
                                {b.reading}
                              </div>
                              <div className="text-xs text-white/80 leading-snug">
                                {b.meaning}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            ) : (
              <div className="rounded-3xl p-6 bg-white/5 border border-white/10 text-center text-white/60">
                Зураг дээрх канжи дээр дарж тайлбарыг харна уу.
              </div>
            )}

            {/* All Kanji List for Current Image */}
            <div className="rounded-3xl p-4 bg-white/5 border border-white/10">
              <div className="text-xs font-extrabold text-white/60 mb-2.5">
                Энэ зураг дээрх бүх канжи ({activeLogo.hotspots.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {activeLogo.hotspots.map((h, idx) => {
                  const isActive = idx === activeHotspotIdx;
                  return (
                    <button
                      key={`${h.kanji}-${idx}`}
                      type="button"
                      onClick={() => selectHotspot(idx, h)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold transition active:scale-95 ${
                        isActive
                          ? "bg-amber-400 text-gray-950 shadow-md"
                          : "bg-white/10 text-white hover:bg-white/15"
                      }`}
                    >
                      <span
                        className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                          isActive
                            ? "bg-gray-950/20 text-gray-950"
                            : "bg-white/10 text-white/70"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span>{h.kanji}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Gallery View ──
  return (
    <div className="min-h-screen pb-28 px-4 pt-4 md:px-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/15 text-white flex items-center justify-center text-lg font-bold transition active:scale-95"
            aria-label="Нүүр хуудас"
          >
            ←
          </Link>
          <div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2">
              <span>🏷️</span>
              <span>Logo · Канжи</span>
            </h1>
            <p className="text-xs text-white/60">
              Зураг сонгоод канжи дээр нь дарж орчуулга ба утгын тайлбарыг үзээрэй
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-extrabold">
          {filteredLogos.length} зураг
        </span>
      </div>

      {/* Category Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 no-scrollbar">
        {availableCategories.map((cat) => {
          const meta = CATEGORY_META[cat] ?? CATEGORY_META.other;
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold transition active:scale-95 ${
                isSelected
                  ? "bg-gradient-to-r from-amber-400 to-orange-500 text-gray-950 shadow-lg"
                  : "bg-white/10 text-white/80 hover:bg-white/15"
              }`}
            >
              <span>{meta.icon}</span>
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>

      {/* Logo Cards Grid */}
      {filteredLogos.length === 0 ? (
        <div className="rounded-3xl p-12 bg-white/5 border border-white/10 text-center text-white/50">
          <div className="text-4xl mb-2">🏷️</div>
          <p className="font-bold">Одоогоор лого зураг байхгүй байна</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLogos.map((logo) => {
            const catMeta = CATEGORY_META[logo.category] ?? CATEGORY_META.other;
            return (
              <button
                key={logo._id}
                type="button"
                onClick={() => openLogo(logo.slug)}
                className="group text-left rounded-3xl overflow-hidden bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 hover:border-amber-400/40 transition-all shadow-lg active:scale-[0.98] flex flex-col"
              >
                <div className="relative w-full aspect-[4/3] bg-black/40 overflow-hidden flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logo.imageUrl}
                    alt={logo.title}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-md ${catMeta.badgeClass}`}
                  >
                    <span>{catMeta.icon}</span>
                    <span>{catMeta.label}</span>
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/70 text-amber-300 text-[11px] font-black backdrop-blur-md">
                    {logo.hotspots.length} канжи
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-xs font-bold text-amber-300/90 mb-0.5">
                    {logo.titleJapanese}
                  </div>
                  <h2 className="text-base font-black text-white leading-snug mb-2">
                    {logo.title}
                  </h2>

                  <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
                    {logo.hotspots.slice(0, 4).map((h, i) => (
                      <span
                        key={`${h.kanji}-${i}`}
                        className="px-2 py-0.5 rounded-lg bg-white/10 text-white/85 text-xs font-bold"
                      >
                        {h.kanji}
                      </span>
                    ))}
                    {logo.hotspots.length > 4 && (
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-200 text-xs font-bold">
                        +{logo.hotspots.length - 4}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
