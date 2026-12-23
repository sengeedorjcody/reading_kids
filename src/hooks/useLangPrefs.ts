"use client";

import { useEffect, useState } from "react";

const KEY = "drivingTestLang.v1";

export type TextSize = "sm" | "md" | "lg" | "xl";
export const TEXT_SIZES: readonly TextSize[] = ["sm", "md", "lg", "xl"] as const;

export const TEXT_SIZE_CLASSES: Record<TextSize, { ja: string; sub: string; explain: string }> = {
  sm: { ja: "text-base", sub: "text-xs", explain: "text-xs" },
  md: { ja: "text-lg", sub: "text-sm", explain: "text-sm" },
  lg: { ja: "text-xl", sub: "text-base", explain: "text-base" },
  xl: { ja: "text-2xl", sub: "text-lg", explain: "text-lg" },
};

/** JP / Romaji / MN / EN visibility toggles and text size, remembered in localStorage (shared by the quiz and hazard pages). */
export function useLangPrefs() {
  const [showJa, setShowJa] = useState(true);
  const [showRomaji, setShowRomaji] = useState(false);
  const [showMn, setShowMn] = useState(true);
  const [showEn, setShowEn] = useState(false);
  const [showImage, setShowImage] = useState(true);
  const [textSize, setTextSize] = useState<TextSize>("md");
  const [loaded, setLoaded] = useState(false);

  // Read after mount so server and first client render match.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const v = JSON.parse(raw) as { ja?: boolean; romaji?: boolean; mn?: boolean; en?: boolean; img?: boolean; size?: TextSize };
        if (typeof v.ja === "boolean") setShowJa(v.ja);
        if (typeof v.romaji === "boolean") setShowRomaji(v.romaji);
        if (typeof v.mn === "boolean") setShowMn(v.mn);
        if (typeof v.en === "boolean") setShowEn(v.en);
        if (typeof v.img === "boolean") setShowImage(v.img);
        if (v.size && TEXT_SIZES.includes(v.size)) setTextSize(v.size);
      }
    } catch {
      /* storage unavailable: keep defaults */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ ja: showJa, romaji: showRomaji, mn: showMn, en: showEn, img: showImage, size: textSize }));
    } catch {
      /* ignore */
    }
  }, [loaded, showJa, showRomaji, showMn, showEn, showImage, textSize]);

  function stepTextSize(delta: -1 | 1) {
    setTextSize((cur) => {
      const i = TEXT_SIZES.indexOf(cur);
      const next = Math.max(0, Math.min(TEXT_SIZES.length - 1, i + delta));
      return TEXT_SIZES[next];
    });
  }

  return {
    showJa, setShowJa,
    showRomaji, setShowRomaji,
    showMn, setShowMn,
    showEn, setShowEn,
    showImage, setShowImage,
    textSize, setTextSize, stepTextSize,
  };
}
