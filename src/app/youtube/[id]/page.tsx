"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { IYoutubeVideo } from "@/lib/db/models/YoutubeVideo";
import { useSpeech } from "@/hooks/useSpeech";

interface DictEntry {
  japanese_word: string;
  hiragana?: string;
  romaji?: string;
  english_meaning?: string;
  mongolian_meaning?: string;
  example_image_url?: string;
}

interface Token {
  text: string;
  isWord: boolean; // false for punctuation/whitespace segments
}

interface Selection {
  lineIndex: number;
  tokenStart: number; // inclusive token index
  tokenEnd: number;   // exclusive
  text: string;
}

interface TrackVisibility {
  ja: boolean;
  romaji: boolean;
  en: boolean;
  mn: boolean;
}

const PREFS_KEY = "youtube-lang-prefs";
const DEFAULT_VISIBILITY: TrackVisibility = {
  ja: true,
  romaji: true,
  en: true,
  mn: true,
};

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const MAX_MERGE_TOKENS = 3; // adjacent word-segmenter tokens to try merging for compound words

// Prefer the real Intl.Segmenter (ICU dictionary-based word breaking, built into
// modern browsers) so words like 話します / 自己紹介 keep proper boundaries instead
// of being split character-by-character.
const jaSegmenter: Intl.Segmenter | null =
  typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("ja", { granularity: "word" }) : null;

// Trailing/leading punctuation (。、！？!?.,「」『』・…) shouldn't be part of a
// lookup — split it into its own non-word token so it never reaches the dictionary.
const PUNCT = "。、！？!?.,「」『』・…";
const PUNCT_SPLIT = new RegExp(`^([${PUNCT}]*)([\\s\\S]*?)([${PUNCT}]*)$`);

function splitPunctuation(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (const t of tokens) {
    if (!t.isWord) { out.push(t); continue; }
    const m = t.text.match(PUNCT_SPLIT);
    const [, lead, core, trail] = m ?? ["", "", t.text, ""];
    if (!core) { out.push({ text: t.text, isWord: false }); continue; }
    if (lead) out.push({ text: lead, isWord: false });
    out.push({ text: core, isWord: true });
    if (trail) out.push({ text: trail, isWord: false });
  }
  return out;
}

function segmentLine(text: string): Token[] {
  // Lines that were manually pre-segmented with spaces (e.g. "私 は 今日") keep that as-is.
  if (/\s/.test(text)) {
    const tokens = text.split(/(\s+)/).filter(Boolean).map((t) => ({ text: t, isWord: !/^\s+$/.test(t) }));
    return splitPunctuation(tokens);
  }
  if (jaSegmenter) {
    const tokens = Array.from(jaSegmenter.segment(text)).map((s) => ({ text: s.segment, isWord: !!s.isWordLike }));
    return splitPunctuation(tokens);
  }
  return splitPunctuation([{ text, isWord: true }]);
}

async function fetchDictEntry(text: string): Promise<DictEntry | null> {
  const res = await fetch(`/api/dictionary?q=${encodeURIComponent(text)}&exact=true&limit=1`);
  const data = await res.json();
  return data.words?.[0] ?? null;
}

declare global {
  interface Window {
    YT: any; // eslint-disable-line @typescript-eslint/no-explicit-any
    onYouTubeIframeAPIReady: () => void;
  }
}

export default function YoutubeStudyPage({ params }: { params: { id: string } }) {
  const [video, setVideo] = useState<IYoutubeVideo | null>(null);
  const [videoList, setVideoList] = useState<{ _id: string; title: string }[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [dictEntry, setDictEntry] = useState<DictEntry | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [videoWidthPct, setVideoWidthPct] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [tracks, setTracks] = useState<TrackVisibility>(DEFAULT_VISIBILITY);
  const [showDict, setShowDict] = useState(true);
  const columnsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setTracks({
          ja: parsed.ja ?? true,
          romaji: parsed.romaji ?? true,
          en: parsed.en ?? true,
          mn: parsed.mn ?? true,
        });
      }
      const savedDict = localStorage.getItem("youtube-show-dict");
      if (savedDict !== null) setShowDict(savedDict === "true");
    } catch {}
  }, []);

  const toggleDict = () => {
    setShowDict((prev) => {
      const next = !prev;
      try { localStorage.setItem("youtube-show-dict", String(next)); } catch {}
      return next;
    });
  };

  const toggleTrack = (key: keyof TrackVisibility) => {
    setTracks((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const playerRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const playerElRef = useRef<HTMLDivElement>(null);
  const activeLineRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const router = useRouter();
  const { speak } = useSpeech();

  // Fetch video data
  useEffect(() => {
    fetch(`/api/youtube/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.error) { router.replace("/youtube"); return; }
        setVideo(data);
      })
      .catch(() => router.replace("/youtube"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  // Fetch the full video list once, so swipe/buttons can move to the next/prev video
  useEffect(() => {
    fetch("/api/youtube")
      .then((r) => r.json())
      .then((data) => setVideoList(Array.isArray(data) ? data.map((v: IYoutubeVideo) => ({ _id: v._id, title: v.title })) : []))
      .catch(() => {});
  }, []);

  const currentVideoIndex = videoList.findIndex((v) => v._id === params.id);
  const hasPrevVideo = currentVideoIndex > 0;
  const hasNextVideo = currentVideoIndex >= 0 && currentVideoIndex < videoList.length - 1;

  const goToPrevVideo = useCallback(() => {
    if (currentVideoIndex > 0) router.push(`/youtube/${videoList[currentVideoIndex - 1]._id}`);
  }, [currentVideoIndex, videoList, router]);

  const goToNextVideo = useCallback(() => {
    if (currentVideoIndex >= 0 && currentVideoIndex < videoList.length - 1) {
      router.push(`/youtube/${videoList[currentVideoIndex + 1]._id}`);
    }
  }, [currentVideoIndex, videoList, router]);

  // Swipe (mobile touch) switches videos. Wheel/scroll does NOT — on desktop
  // the ▲▼ buttons are the only way to switch, so trackpad/mouse scrolling
  // over the transcript or dictionary panels behaves like normal page scroll.
  // Touches that land on the YouTube iframe never reach this listener at all
  // (separate cross-origin browsing context), so this only fires for gestures
  // starting on our own UI — header, transcript, dictionary, margins — and
  // never steals a tap meant for the video player's own controls.
  useEffect(() => {
    let touchStartY = 0;
    let touchStartX = 0;

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const dy = e.changedTouches[0].clientY - touchStartY;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) * 1.5) {
        if (dy < 0) goToNextVideo(); else goToPrevVideo();
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [goToNextVideo, goToPrevVideo]);

  // Load YouTube IFrame API + create player once we have the video id
  useEffect(() => {
    if (!video) return;

    const createPlayer = () => {
      if (!playerElRef.current) return;
      playerRef.current = new window.YT.Player(playerElRef.current, {
        videoId: video.youtubeId,
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (e: { data: number }) => {
            if (e.data === 1) { // playing
              pollRef.current = setInterval(() => {
                const t = playerRef.current?.getCurrentTime?.();
                if (typeof t === "number") setCurrentTime(t);
              }, 300);
            } else if (pollRef.current) {
              clearInterval(pollRef.current);
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
    } else {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);
      window.onYouTubeIframeAPIReady = createPlayer;
    }

    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [video]);

  // Auto-scroll active transcript line into view
  useEffect(() => {
    activeLineRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [currentTime]);

  // Track desktop (3-columns-in-a-row) vs mobile layout so the video column
  // only gets a custom drag-resized width when columns are actually side by side.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const startColumnResize = (e: React.PointerEvent) => {
    e.preventDefault();
    const rect = columnsRef.current?.getBoundingClientRect();
    if (!rect) return;
    setIsResizing(true);
    const onMove = (ev: PointerEvent) => {
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setVideoWidthPct(Math.min(75, Math.max(25, pct)));
    };
    const onUp = () => {
      setIsResizing(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Default video column width matches what the equal-columns layout would
  // give it (1/3 with a transcript, 1/2 without) — dragging can then grow or
  // shrink it from there instead of snapping to a fixed 50% on first render.
  useEffect(() => {
    if (!video || videoWidthPct !== null) return;
    setVideoWidthPct(video.transcript.length > 0 ? 100 / 3 : 50);
  }, [video, videoWidthPct]);

  // Segment every line into words once, when the video loads
  const linesTokens = useMemo(
    () => video ? video.transcript.map((line) => segmentLine(line.text)) : [],
    [video]
  );

  const activeIndex = video
    ? video.transcript.reduce((best, line, i) => (line.start <= currentTime ? i : best), -1)
    : -1;

  const seekTo = (start: number) => {
    playerRef.current?.seekTo?.(start, true);
    playerRef.current?.playVideo?.();
  };

  // Tap a word token: try merging it with the next 1-2 tokens to catch
  // compound words, picking the longest combination that's actually in the
  // dictionary (falls back to just the tapped token if nothing matches).
  const lookupAt = useCallback((lineIndex: number, tokens: Token[], tokenIndex: number) => {
    if (!tokens[tokenIndex]?.isWord) return;

    let mergeCount = 1;
    while (
      mergeCount < MAX_MERGE_TOKENS &&
      tokens[tokenIndex + mergeCount]?.isWord
    ) {
      mergeCount++;
    }

    const candidates: { text: string; tokenEnd: number }[] = [];
    for (let n = mergeCount; n >= 1; n--) {
      const text = tokens.slice(tokenIndex, tokenIndex + n).map((t) => t.text).join("");
      candidates.push({ text, tokenEnd: tokenIndex + n });
    }

    const fallback = candidates[candidates.length - 1];
    setShowDict(true);
    setSelection({ lineIndex, tokenStart: tokenIndex, tokenEnd: fallback.tokenEnd, text: fallback.text });
    setDictEntry(null);
    setLookupLoading(true);

    Promise.all(candidates.map((c) => fetchDictEntry(c.text).catch(() => null)))
      .then((results) => {
        const hitIndex = results.findIndex((r) => r !== null);
        const matched = hitIndex >= 0 ? candidates[hitIndex] : fallback;
        setSelection({ lineIndex, tokenStart: tokenIndex, tokenEnd: matched.tokenEnd, text: matched.text });
        setDictEntry(hitIndex >= 0 ? results[hitIndex] : null);
        speak(matched.text);
      })
      .finally(() => setLookupLoading(false));
  }, [speak]);

  // Manual dictionary search — used when a video has no transcript to tap words from.
  const searchWord = useCallback((query: string) => {
    const text = query.trim();
    if (!text) return;
    setSelection({ lineIndex: -1, tokenStart: 0, tokenEnd: 0, text });
    setDictEntry(null);
    setLookupLoading(true);
    fetchDictEntry(text)
      .then((entry) => { setDictEntry(entry); speak(text); })
      .catch(() => setDictEntry(null))
      .finally(() => setLookupLoading(false));
  }, [speak]);

  if (!video) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/youtube-icon.svg" alt="" className="w-12 h-12 opacity-70" />
      </div>
    );
  }

  const hasTranscript = video.transcript.length > 0;
  const hasRomaji = video.transcript.some((l) => Boolean(l.romaji));
  const hasEn = video.transcript.some((l) => Boolean(l.en));
  const hasMn = video.transcript.some((l) => Boolean(l.mn));
  const hasAnyTranslation = hasRomaji || hasEn || hasMn;

  const trackButtons: {
    key: keyof TrackVisibility;
    label: string;
    activeClass: string;
  }[] = [
    { key: "ja", label: "🇯🇵 日本語", activeClass: "bg-white/20 text-white border-white/40" },
    ...(hasRomaji ? [{ key: "romaji" as const, label: "🔤 Romaji", activeClass: "bg-pink-500/30 text-pink-200 border-pink-400/50" }] : []),
    ...(hasEn ? [{ key: "en" as const, label: "🇬🇧 English", activeClass: "bg-sky-500/30 text-sky-200 border-sky-400/50" }] : []),
    ...(hasMn ? [{ key: "mn" as const, label: "🇲🇳 Монгол", activeClass: "bg-emerald-500/30 text-emerald-200 border-emerald-400/50" }] : []),
  ];

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-black">
      {/* Header */}
      <div className="flex-shrink-0 flex flex-wrap items-center gap-2 px-3 py-2 border-b border-white/10" style={{ background: "#111827" }}>
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            onClick={() => router.push("/youtube")}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white active:scale-90 flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.1)" }}
          >
            ←
          </button>
          <h1 className="text-white font-black text-sm truncate flex-1">{video.title}</h1>
        </div>
        {hasAnyTranslation && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {trackButtons.map((btn) => {
              const active = tracks[btn.key];
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => toggleTrack(btn.key)}
                  aria-pressed={active}
                  className={`${btn.key === "mn" ? "font-mn " : ""}px-2.5 py-1 rounded-full text-xs font-bold border transition-all active:scale-95 ${
                    active
                      ? btn.activeClass
                      : "bg-white/5 text-white/35 border-white/10 line-through"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        )}
        <div className="flex items-center gap-1 flex-shrink-0">
          {hasTranscript && (
            <button
              type="button"
              onClick={toggleDict}
              aria-pressed={showDict}
              title={showDict ? "Толь бичиг хаах" : "Толь бичиг нээх"}
              className={`font-mn px-2.5 h-8 rounded-xl flex items-center justify-center text-xs font-bold border transition-all active:scale-95 ${
                showDict
                  ? "bg-amber-500/25 text-amber-200 border-amber-400/40"
                  : "bg-white/5 text-white/45 border-white/10"
              }`}
            >
              📖 Толь
            </button>
          )}
          <button
            onClick={goToPrevVideo}
            disabled={!hasPrevVideo}
            title="Өмнөх видео"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white active:scale-90 disabled:opacity-30 transition-all"
            style={{ background: "rgba(255,255,255,0.1)" }}
          >
            ▲
          </button>
          <button
            onClick={goToNextVideo}
            disabled={!hasNextVideo}
            title="Дараагийн видео"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white active:scale-90 disabled:opacity-30 transition-all"
            style={{ background: "rgba(255,255,255,0.1)" }}
          >
            ▼
          </button>
        </div>
      </div>

      {/* 1 + 2 + 3: on desktop, three columns side by side (video is drag-resizable); on mobile, stacked */}
      <div ref={columnsRef} className="flex-1 flex flex-col min-[900px]:flex-row min-h-0">
        {/* 1. Video column */}
        <div
          className="flex-shrink-0 min-[900px]:flex-1 w-full aspect-video min-[900px]:aspect-auto min-[900px]:h-full bg-black"
          style={isDesktop && videoWidthPct !== null ? { width: `${videoWidthPct}%`, flex: "none" } : undefined}
        >
          <div ref={playerElRef} className="w-full h-full" />
        </div>

        {/* Drag handle to resize the video column (desktop only) */}
        <div
          onPointerDown={startColumnResize}
          className="hidden min-[900px]:flex flex-shrink-0 items-center justify-center active:bg-white/10 transition-colors"
          style={{ width: 10, cursor: "col-resize", background: "rgba(255,255,255,0.03)" }}
        >
          <div style={{ width: 3, height: 32, borderRadius: 999, background: "rgba(255,255,255,0.2)" }} />
        </div>

        {/* While resizing, block pointer events from reaching the YouTube iframe —
            it's cross-origin, so a mouseup/pointerup released over it never bubbles
            back to our window listeners and the drag would get stuck "on" forever. */}
        {isResizing && (
          <div className="fixed inset-0 z-[9999]" style={{ cursor: "col-resize" }} />
        )}

        {/* 2. Transcript column — only when the video has one */}
        {hasTranscript && (
        <div className="flex-1 min-[900px]:border-l overflow-y-auto px-3 py-3 min-h-0 space-y-1.5" style={{ background: "#0f172a", borderColor: "rgba(255,255,255,0.1)" }}>
          {video.transcript.map((line, i) => {
            const isActive = i === activeIndex;
            const tokens = linesTokens[i] ?? [];
            return (
              <div
                key={i}
                ref={isActive ? activeLineRef : undefined}
                onClick={() => seekTo(line.start)}
                className="rounded-2xl px-3 py-2 cursor-pointer transition-all"
                style={{
                  background: isActive ? "rgba(139,92,246,0.25)" : hasAnyTranslation ? "rgba(255,255,255,0.025)" : "transparent",
                  border: isActive ? "1px solid rgba(139,92,246,0.5)" : hasAnyTranslation ? "1px solid rgba(255,255,255,0.05)" : "1px solid transparent",
                }}
              >
                {hasAnyTranslation && (
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isActive ? "bg-purple-500/40 text-purple-100" : "bg-white/5 text-white/35"
                      }`}
                    >
                      {formatTime(line.start)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(line.text.replace(/\s+/g, ""));
                      }}
                      title="Япон дуудлага сонсох"
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-xs text-white/50 hover:text-white hover:bg-white/10 active:scale-90 transition-all"
                    >
                      🔊
                    </button>
                  </div>
                )}

                <div className="w-full space-y-1">
                  {(!hasAnyTranslation || tracks.ja) && (
                    <div className="flex flex-wrap">
                      {tokens.map((tok, ti) => {
                        const isSelected = !!selection && selection.lineIndex === i && ti >= selection.tokenStart && ti < selection.tokenEnd;
                        return (
                          <span
                            key={ti}
                            onClick={tok.isWord ? (e) => { e.stopPropagation(); lookupAt(i, tokens, ti); } : undefined}
                            className={`font-normal rounded transition-all whitespace-pre ${tok.isWord ? "cursor-pointer hover:bg-white/10" : ""}`}
                            style={{
                              color: isActive ? "#fff" : "rgba(255,255,255,0.75)",
                              fontSize: isActive && hasAnyTranslation ? 17 : 16,
                              background: isSelected ? "rgba(251,191,36,0.35)" : "transparent",
                            }}
                          >
                            {tok.text}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {hasRomaji && tracks.romaji && line.romaji && (
                    <p className={`text-xs sm:text-sm font-normal leading-snug ${isActive ? "text-pink-200" : "text-pink-300/60"}`}>
                      {line.romaji}
                    </p>
                  )}

                  {hasEn && tracks.en && line.en && (
                    <p className={`text-xs sm:text-sm leading-snug ${isActive ? "text-sky-200" : "text-sky-200/55"}`}>
                      {line.en}
                    </p>
                  )}

                  {hasMn && tracks.mn && line.mn && (
                    <p className={`font-mn text-xs sm:text-sm leading-snug ${isActive ? "text-emerald-200" : "text-emerald-300/60"}`}>
                      {line.mn}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* 3. Dictionary column (toggleable when transcript is present) */}
        {(!hasTranscript || showDict) && (
        <div
          className={`${
            hasTranscript
              ? `${selection ? "block" : "hidden min-[900px]:block"} min-[900px]:w-72 lg:w-80 flex-shrink-0 max-h-56 min-[900px]:max-h-none`
              : "flex-1"
          } border-t min-[900px]:border-t-0 min-[900px]:border-l overflow-y-auto px-4 py-4`}
          style={{ background: "#111827", borderColor: "rgba(255,255,255,0.1)", minHeight: hasTranscript ? undefined : 140 }}
        >
          {!hasTranscript && (
            <form
              onSubmit={(e) => { e.preventDefault(); searchWord(searchQuery); }}
              className="flex items-center gap-2 mb-4"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="単語を入力… (үг бичих)"
                lang="ja"
                className="flex-1 rounded-xl px-3 py-2 text-sm text-white outline-none"
                style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }}
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 active:scale-90 transition-all"
                style={{ background: "rgba(139,92,246,0.4)" }}
              >
                🔍
              </button>
            </form>
          )}
          {!selection && (
            <p className="font-mn text-white/30 text-sm text-center mt-6">
              {hasTranscript ? "Үг дээр дарж утгыг харна уу" : "Дээрх хэсэгт үг бичиж хайна уу"}
            </p>
          )}
          {selection && lookupLoading && (
            <p className="font-mn text-white/40 text-sm text-center mt-6">Хайж байна…</p>
          )}
          {selection && !lookupLoading && (
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-white font-black text-2xl truncate">{selection.text}</span>
                  <button onClick={() => speak(selection.text)} className="text-lg active:scale-90 flex-shrink-0">🔊</button>
                </div>
                {hasTranscript && (
                  <button
                    onClick={() => { setSelection(null); if (!isDesktop) setShowDict(false); }}
                    title="Хаах"
                    className="w-7 h-7 rounded-lg bg-white/10 text-white/70 hover:text-white text-xs flex items-center justify-center flex-shrink-0"
                  >
                    ✕
                  </button>
                )}
              </div>
              {dictEntry ? (
                <div className="space-y-1.5">
                  {dictEntry.hiragana && dictEntry.hiragana !== dictEntry.japanese_word && (
                    <p className="text-purple-300 text-sm font-bold">{dictEntry.hiragana}</p>
                  )}
                  {dictEntry.romaji && <p className="text-white/40 text-xs">{dictEntry.romaji}</p>}
                  {dictEntry.english_meaning && (
                    <p className="text-white/80 text-sm font-bold">{dictEntry.english_meaning}</p>
                  )}
                  {dictEntry.mongolian_meaning && (
                    <p className="font-mn text-emerald-300/90 text-sm">{dictEntry.mongolian_meaning}</p>
                  )}
                  {dictEntry.example_image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={dictEntry.example_image_url} alt={selection.text} className="w-full rounded-xl mt-2 object-contain" style={{ maxHeight: 220 }} />
                  )}
                </div>
              ) : (
                <p className="font-mn text-white/30 text-xs">Толь бичигт олдсонгүй</p>
              )}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
