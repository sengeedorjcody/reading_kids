"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { KARAOKE_SONGS, getKaraokeSong } from "@/data/karaokeSongs";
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
  isWord: boolean;
}

interface Selection {
  lineIndex: number;
  tokenStart: number;
  tokenEnd: number;
  text: string;
}

interface TrackVisibility {
  ja: boolean;
  romaji: boolean;
  en: boolean;
  mn: boolean;
}

const PREFS_KEY = "karaoke-lang-prefs";
const DEFAULT_VISIBILITY: TrackVisibility = {
  ja: true,
  romaji: true,
  en: true,
  mn: true,
};

const MAX_MERGE_TOKENS = 3;

const jaSegmenter: Intl.Segmenter | null =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter("ja", { granularity: "word" })
    : null;

const PUNCT = "。、！？!?.,「」『』・…";
const PUNCT_SPLIT = new RegExp(`^([${PUNCT}]*)([\\s\\S]*?)([${PUNCT}]*)$`);

function splitPunctuation(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (const t of tokens) {
    if (!t.isWord) {
      out.push(t);
      continue;
    }
    const m = t.text.match(PUNCT_SPLIT);
    const [, lead, core, trail] = m ?? ["", "", t.text, ""];
    if (!core) {
      out.push({ text: t.text, isWord: false });
      continue;
    }
    if (lead) out.push({ text: lead, isWord: false });
    out.push({ text: core, isWord: true });
    if (trail) out.push({ text: trail, isWord: false });
  }
  return out;
}

function segmentLine(text: string): Token[] {
  if (/\s/.test(text)) {
    const tokens = text
      .split(/(\s+)/)
      .filter(Boolean)
      .map((t) => ({ text: t, isWord: !/^\s+$/.test(t) }));
    return splitPunctuation(tokens);
  }
  if (jaSegmenter) {
    const tokens = Array.from(jaSegmenter.segment(text)).map((s) => ({
      text: s.segment,
      isWord: !!s.isWordLike,
    }));
    return splitPunctuation(tokens);
  }
  return splitPunctuation([{ text, isWord: true }]);
}

async function fetchDictEntry(text: string): Promise<DictEntry | null> {
  const res = await fetch(
    `/api/dictionary?q=${encodeURIComponent(text)}&exact=true&limit=1`
  );
  const data = await res.json();
  return data.words?.[0] ?? null;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function KaraokePlayerPage({
  params,
}: {
  params: { id: string };
}) {
  const song = useMemo(() => getKaraokeSong(params.id), [params.id]);
  const router = useRouter();
  const { speak } = useSpeech();

  const [currentTime, setCurrentTime] = useState(0);
  const [tracks, setTracks] = useState<TrackVisibility>(DEFAULT_VISIBILITY);
  const [showDict, setShowDict] = useState(true);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [dictEntry, setDictEntry] = useState<DictEntry | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [videoWidthPct, setVideoWidthPct] = useState<number>(36);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  const columnsRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const playerElRef = useRef<HTMLDivElement>(null);
  const activeLineRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Redirect if song not found
  useEffect(() => {
    if (!song) router.replace("/karaoke");
  }, [song, router]);

  // Restore saved track visibility preferences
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
      const savedDict = localStorage.getItem("karaoke-show-dict");
      if (savedDict !== null) setShowDict(savedDict === "true");
    } catch {}
  }, []);

  const toggleDict = () => {
    setShowDict((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("karaoke-show-dict", String(next));
      } catch {}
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

  // Song navigation (prev/next)
  const songIndex = KARAOKE_SONGS.findIndex((s) => s.id === params.id);
  const hasPrevSong = songIndex > 0;
  const hasNextSong = songIndex >= 0 && songIndex < KARAOKE_SONGS.length - 1;

  const goToPrevSong = useCallback(() => {
    if (songIndex > 0) router.push(`/karaoke/${KARAOKE_SONGS[songIndex - 1].id}`);
  }, [songIndex, router]);

  const goToNextSong = useCallback(() => {
    if (songIndex >= 0 && songIndex < KARAOKE_SONGS.length - 1) {
      router.push(`/karaoke/${KARAOKE_SONGS[songIndex + 1].id}`);
    }
  }, [songIndex, router]);

  // Load YouTube IFrame API + create player
  useEffect(() => {
    if (!song) return;

    const createPlayer = () => {
      if (!playerElRef.current) return;
      if (playerRef.current?.destroy) {
        try {
          playerRef.current.destroy();
        } catch {}
      }
      playerRef.current = new window.YT.Player(playerElRef.current, {
        videoId: song.youtubeId,
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (e: { data: number }) => {
            if (e.data === 1) {
              if (pollRef.current) clearInterval(pollRef.current);
              pollRef.current = setInterval(() => {
                const t = playerRef.current?.getCurrentTime?.();
                if (typeof t === "number") setCurrentTime(t);
              }, 200);
            } else if (pollRef.current) {
              clearInterval(pollRef.current);
              pollRef.current = null;
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
    } else {
      const existing = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existing) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      window.onYouTubeIframeAPIReady = createPlayer;
    }

    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [song]);

  // Track desktop vs mobile layout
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
      setVideoWidthPct(Math.min(70, Math.max(24, pct)));
    };
    const onUp = () => {
      setIsResizing(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Pre-segment Japanese lyrics into tappable tokens
  const linesTokens = useMemo(
    () => (song ? song.lyrics.map((line) => segmentLine(line.ja)) : []),
    [song]
  );

  // Active lyric index based on currentTime
  const activeIndex = useMemo(() => {
    if (!song) return -1;
    let idx = -1;
    for (let i = 0; i < song.lyrics.length; i++) {
      if (song.lyrics[i].start <= currentTime) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [song, currentTime]);

  // Auto-scroll active lyric line into view when activeIndex changes
  useEffect(() => {
    if (activeIndex >= 0) {
      activeLineRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeIndex]);

  const seekTo = (start: number) => {
    setCurrentTime(start);
    playerRef.current?.seekTo?.(start, true);
    playerRef.current?.playVideo?.();
  };

  const lookupAt = useCallback(
    (lineIndex: number, tokens: Token[], tokenIndex: number) => {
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
        const text = tokens
          .slice(tokenIndex, tokenIndex + n)
          .map((t) => t.text)
          .join("");
        candidates.push({ text, tokenEnd: tokenIndex + n });
      }

      const fallback = candidates[candidates.length - 1];
      setShowDict(true);
      setSelection({
        lineIndex,
        tokenStart: tokenIndex,
        tokenEnd: fallback.tokenEnd,
        text: fallback.text,
      });
      setDictEntry(null);
      setLookupLoading(true);

      Promise.all(
        candidates.map((c) => fetchDictEntry(c.text).catch(() => null))
      )
        .then((results) => {
          const hitIndex = results.findIndex((r) => r !== null);
          const matched = hitIndex >= 0 ? candidates[hitIndex] : fallback;
          setSelection({
            lineIndex,
            tokenStart: tokenIndex,
            tokenEnd: matched.tokenEnd,
            text: matched.text,
          });
          setDictEntry(hitIndex >= 0 ? results[hitIndex] : null);
          speak(matched.text);
        })
        .finally(() => setLookupLoading(false));
    },
    [speak]
  );

  if (!song) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-3xl">
        🎤
      </div>
    );
  }

  const anyTrackVisible = tracks.ja || tracks.romaji || tracks.en || tracks.mn;

  const trackButtons: {
    key: keyof TrackVisibility;
    label: string;
    activeClass: string;
  }[] = [
    {
      key: "ja",
      label: "🇯🇵 日本語",
      activeClass: "bg-white/20 text-white border-white/40",
    },
    {
      key: "romaji",
      label: "🔤 Romaji",
      activeClass: "bg-pink-500/30 text-pink-200 border-pink-400/50",
    },
    {
      key: "en",
      label: "🇬🇧 English",
      activeClass: "bg-sky-500/30 text-sky-200 border-sky-400/50",
    },
    {
      key: "mn",
      label: "🇲🇳 Монгол",
      activeClass: "bg-emerald-500/30 text-emerald-200 border-emerald-400/50",
    },
  ];

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-black">
      {/* Header */}
      <div
        className="flex-shrink-0 flex flex-wrap items-center gap-2 px-3 py-2 border-b border-white/10"
        style={{ background: "#111827" }}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            onClick={() => router.push("/karaoke")}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white active:scale-90 flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.1)" }}
            title="Буцах"
          >
            ←
          </button>
          <div className="min-w-0">
            <h1 className="text-white font-black text-sm truncate">
              🎤 {song.title}{" "}
              <span className="text-pink-300/80 font-bold">
                — {song.artist}
              </span>
            </h1>
            <p className="font-mn text-[11px] text-white/45 truncate">
              {song.titleRomaji} · {song.titleMn}
            </p>
          </div>
        </div>

        {/* Language visibility toggle pills */}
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

        {/* Dict toggle + SRT download + prev/next controls */}
        <div className="flex items-center gap-1 flex-shrink-0">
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
          {song.srtUrl && (
            <a
              href={song.srtUrl}
              download={`${song.id}.srt`}
              title="Зассан SRT файл татах"
              className="px-2.5 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white/70 hover:text-white active:scale-95 transition-all"
              style={{ background: "rgba(255,255,255,0.08)" }}
            >
              ⬇ SRT
            </a>
          )}
          {KARAOKE_SONGS.length > 1 && (
            <>
              <button
                onClick={goToPrevSong}
                disabled={!hasPrevSong}
                title="Өмнөх дуу"
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white active:scale-90 disabled:opacity-30 transition-all"
                style={{ background: "rgba(255,255,255,0.1)" }}
              >
                ▲
              </button>
              <button
                onClick={goToNextSong}
                disabled={!hasNextSong}
                title="Дараагийн дуу"
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white active:scale-90 disabled:opacity-30 transition-all"
                style={{ background: "rgba(255,255,255,0.1)" }}
              >
                ▼
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main 3-column desktop / stacked mobile layout */}
      <div
        ref={columnsRef}
        className="flex-1 flex flex-col min-[900px]:flex-row min-h-0"
      >
        {/* 1. YouTube Video Column */}
        <div
          className="flex-shrink-0 min-[900px]:flex-1 w-full aspect-video min-[900px]:aspect-auto min-[900px]:h-full bg-black"
          style={
            isDesktop
              ? { width: `${videoWidthPct}%`, flex: "none" }
              : undefined
          }
        >
          <div ref={playerElRef} className="w-full h-full" />
        </div>

        {/* Drag handle (desktop only) */}
        <div
          onPointerDown={startColumnResize}
          className="hidden min-[900px]:flex flex-shrink-0 items-center justify-center active:bg-white/10 transition-colors"
          style={{
            width: 10,
            cursor: "col-resize",
            background: "rgba(255,255,255,0.03)",
          }}
        >
          <div
            style={{
              width: 3,
              height: 32,
              borderRadius: 999,
              background: "rgba(255,255,255,0.2)",
            }}
          />
        </div>

        {isResizing && (
          <div
            className="fixed inset-0 z-[9999]"
            style={{ cursor: "col-resize" }}
          />
        )}

        {/* 2. Karaoke Lyrics Column */}
        <div
          className="flex-1 min-[900px]:border-l overflow-y-auto px-3 py-3 min-h-0 space-y-2"
          style={{
            background: "#0f172a",
            borderColor: "rgba(255,255,255,0.1)",
          }}
        >
          {!anyTrackVisible ? (
            <div className="font-mn text-center py-16 text-white/40 text-sm">
              Дээрх товчнуудаас харах хэлээ сонгоно уу (🇯🇵 日本語, Romaji, English, Монгол)
            </div>
          ) : (
            song.lyrics.map((line, i) => {
              const isActive = i === activeIndex;
              const tokens = linesTokens[i] ?? [];
              return (
                <div
                  key={i}
                  ref={isActive ? activeLineRef : undefined}
                  onClick={() => seekTo(line.start)}
                  className="rounded-2xl px-3.5 py-2.5 cursor-pointer transition-all"
                  style={{
                    background: isActive
                      ? "linear-gradient(135deg, rgba(236,72,153,0.22), rgba(139,92,246,0.24))"
                      : "rgba(255,255,255,0.025)",
                    border: isActive
                      ? "1px solid rgba(236,72,153,0.55)"
                      : "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isActive
                          ? "bg-pink-500/40 text-pink-100"
                          : "bg-white/5 text-white/35"
                      }`}
                    >
                      {formatTime(line.start)}
                    </span>

                    {/* Speak Japanese line button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(line.ja.replace(/\s+/g, ""));
                      }}
                      title="Япон дуудлага сонсох"
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-xs text-white/50 hover:text-white hover:bg-white/10 active:scale-90 transition-all"
                    >
                      🔊
                    </button>
                  </div>

                  <div className="w-full space-y-1">
                    {/* Japanese line with tappable words */}
                    {tracks.ja && (
                      <div className="flex flex-wrap items-baseline leading-relaxed">
                        {tokens.map((tok, ti) => {
                          const isSelected =
                            !!selection &&
                            selection.lineIndex === i &&
                            ti >= selection.tokenStart &&
                            ti < selection.tokenEnd;
                          return (
                            <span
                              key={ti}
                              onClick={
                                tok.isWord
                                  ? (e) => {
                                      e.stopPropagation();
                                      lookupAt(i, tokens, ti);
                                    }
                                  : undefined
                              }
                              className={`font-normal rounded px-0.5 transition-all whitespace-pre ${
                                tok.isWord
                                  ? "cursor-pointer hover:bg-white/10"
                                  : ""
                              }`}
                              style={{
                                color: isActive
                                  ? "#ffffff"
                                  : "rgba(255,255,255,0.78)",
                                fontSize: isActive ? 19 : 16,
                                background: isSelected
                                  ? "rgba(251,191,36,0.38)"
                                  : "transparent",
                              }}
                            >
                              {tok.text}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Romaji */}
                    {tracks.romaji && (
                      <p
                        className={`text-xs sm:text-sm font-normal leading-snug ${
                          isActive ? "text-pink-200" : "text-pink-300/60"
                        }`}
                      >
                        {line.romaji}
                      </p>
                    )}

                    {/* English */}
                    {tracks.en && (
                      <p
                        className={`text-xs sm:text-sm leading-snug ${
                          isActive ? "text-sky-200" : "text-sky-200/55"
                        }`}
                      >
                        {line.en}
                      </p>
                    )}

                    {/* Mongolian */}
                    {tracks.mn && (
                      <p
                        className={`font-mn text-xs sm:text-sm leading-snug ${
                          isActive ? "text-emerald-200" : "text-emerald-300/60"
                        }`}
                      >
                        {line.mn}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 3. Dictionary Column (toggleable; compact drawer on mobile when a word is tapped) */}
        {showDict && (
        <div
          className={`${
            selection ? "block" : "hidden min-[900px]:block"
          } min-[900px]:w-72 lg:w-80 flex-shrink-0 border-t min-[900px]:border-t-0 min-[900px]:border-l overflow-y-auto px-4 py-4 max-h-56 min-[900px]:max-h-none`}
          style={{
            background: "#111827",
            borderColor: "rgba(255,255,255,0.1)",
          }}
        >
          {!selection && (
            <p className="font-mn text-white/30 text-sm text-center mt-6">
              Япон үг дээр дарж утгыг харна уу
            </p>
          )}
          {selection && lookupLoading && (
            <p className="font-mn text-white/40 text-sm text-center mt-4">
              Хайж байна…
            </p>
          )}
          {selection && !lookupLoading && (
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-white font-black text-2xl truncate">
                    {selection.text}
                  </span>
                  <button
                    onClick={() => speak(selection.text)}
                    className="text-lg active:scale-90 flex-shrink-0"
                  >
                    🔊
                  </button>
                </div>
                <button
                  onClick={() => { setSelection(null); if (!isDesktop) setShowDict(false); }}
                  title="Хаах"
                  className="w-7 h-7 rounded-lg bg-white/10 text-white/70 hover:text-white text-xs flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
              {dictEntry ? (
                <div className="space-y-1.5">
                  {dictEntry.hiragana &&
                    dictEntry.hiragana !== dictEntry.japanese_word && (
                      <p className="text-purple-300 text-sm font-bold">
                        {dictEntry.hiragana}
                      </p>
                    )}
                  {dictEntry.romaji && (
                    <p className="text-white/45 text-xs">{dictEntry.romaji}</p>
                  )}
                  {dictEntry.english_meaning && (
                    <p className="text-sky-200 text-sm font-bold">
                      {dictEntry.english_meaning}
                    </p>
                  )}
                  {dictEntry.mongolian_meaning && (
                    <p className="font-mn text-emerald-300/90 text-sm">
                      {dictEntry.mongolian_meaning}
                    </p>
                  )}
                  {dictEntry.example_image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={dictEntry.example_image_url}
                      alt={selection.text}
                      className="w-full rounded-xl mt-2 object-contain"
                      style={{ maxHeight: 200 }}
                    />
                  )}
                </div>
              ) : (
                <p className="font-mn text-white/35 text-xs">
                  Толь бичигт олдсонгүй
                </p>
              )}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
