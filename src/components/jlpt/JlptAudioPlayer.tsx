"use client";

import { useEffect, useRef, useState } from "react";
import { useSpeech } from "@/hooks/useSpeech";
import { isPunctuationToken, tokenizeBellaLine } from "@/lib/bellaTokenizer";

interface JlptAudioPlayerProps {
  audioUrl?: string;
  scriptJa?: string;
  titleJa?: string;
  allowTranscript?: boolean;
  onWordClick?: (word: string) => void;
}

function fmtSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const SPEEDS = [0.75, 1, 1.25] as const;

export default function JlptAudioPlayer({
  audioUrl,
  scriptJa,
  titleJa,
  allowTranscript = true,
  onWordClick,
}: JlptAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [errorFallback, setErrorFallback] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const { speak, stop } = useSpeech();

  // Reset state whenever the question/audio changes
  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setErrorFallback(false);
    setShowScript(false);
    stop();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [audioUrl, scriptJa, stop]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  function togglePlay() {
    if (!audioUrl || errorFallback) {
      if (playing) {
        stop();
        setPlaying(false);
      } else if (scriptJa) {
        speak(scriptJa, "ja-JP");
        setPlaying(true);
      }
      return;
    }

    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      el.playbackRate = speed;
      el.play().catch(() => {
        setErrorFallback(true);
        if (scriptJa) {
          speak(scriptJa, "ja-JP");
          setPlaying(true);
        }
      });
    }
  }

  function replay() {
    if (!audioUrl || errorFallback) {
      stop();
      if (scriptJa) {
        speak(scriptJa, "ja-JP");
        setPlaying(true);
      }
      return;
    }
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    el.playbackRate = speed;
    el.play().catch(() => setErrorFallback(true));
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const t = Number(e.target.value);
    setCurrentTime(t);
    if (audioRef.current) {
      audioRef.current.currentTime = t;
    }
  }

  return (
    <div className="rounded-2xl border border-sky-400/30 bg-sky-950/40 p-4 backdrop-blur-sm">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => setErrorFallback(true)}
        />
      )}

      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-sky-300 text-base">
            🎧
          </span>
          <div className="min-w-0">
            <div className="text-xs font-medium text-sky-300/90">
              聴解オーディオ・Сонсголын аудио
            </div>
            {titleJa && (
              <div className="text-sm font-semibold text-white truncate">
                {titleJa}
              </div>
            )}
          </div>
        </div>

        {/* Speed controls */}
        {!errorFallback && audioUrl && (
          <div className="flex items-center gap-1 rounded-lg bg-white/5 p-1">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-2 py-0.5 rounded-md text-xs font-semibold transition ${
                  speed === s
                    ? "bg-sky-500 text-white"
                    : "text-slate-300 hover:bg-white/10"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Controls + Seekbar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-500 hover:bg-sky-400 active:scale-95 text-white font-bold shadow-lg shadow-sky-500/30 transition"
          aria-label={playing ? "Pause audio" : "Play audio"}
        >
          {playing ? "❚❚" : "▶"}
        </button>

        <button
          type="button"
          onClick={replay}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white text-sm transition"
          title="Эхнээс нь сонсох"
        >
          ↺
        </button>

        <div className="flex-1 flex flex-col gap-1">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={Math.min(currentTime, duration || 100)}
            onChange={handleSeek}
            disabled={!audioUrl || errorFallback || duration === 0}
            className="w-full accent-sky-400 cursor-pointer h-1.5 rounded-lg bg-white/15"
          />
          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>{errorFallback ? "TTS горим" : fmtSec(currentTime)}</span>
            <span>{errorFallback ? "" : fmtSec(duration)}</span>
          </div>
        </div>
      </div>

      {/* Transcript toggle */}
      {scriptJa && allowTranscript && (
        <div className="mt-3 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => setShowScript((v) => !v)}
            className="text-xs font-medium text-sky-300 hover:text-sky-200 flex items-center gap-1.5 transition"
          >
            <span>{showScript ? "▼" : "▶"}</span>
            <span>{showScript ? "Скрипт нуух" : "Скрипт харах (スクリプト)"}</span>
          </button>
          {showScript && (
            <div className="mt-2 rounded-xl bg-slate-900/70 p-3 text-sm leading-relaxed text-slate-200 font-jp border border-white/10 space-y-1">
              {onWordClick ? (
                scriptJa.split("\n").map((line, li) => (
                  <div key={li}>
                    {tokenizeBellaLine(line).map((tok, ti) =>
                      isPunctuationToken(tok) ? (
                        <span key={ti}>{tok}</span>
                      ) : (
                        <span
                          key={ti}
                          role="button"
                          tabIndex={0}
                          onClick={() => onWordClick(tok)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") onWordClick(tok);
                          }}
                          className="cursor-pointer rounded px-0.5 hover:bg-sky-400/25 hover:text-sky-200 active:bg-sky-400/35 transition"
                        >
                          {tok}
                        </span>
                      )
                    )}
                  </div>
                ))
              ) : (
                <div className="whitespace-pre-line">{scriptJa}</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
