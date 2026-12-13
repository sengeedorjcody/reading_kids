"use client";

import { useEffect, useRef, useState } from "react";
import { buildFacebookEmbedUrl } from "@/lib/reels/parseFacebookReelUrl";

interface StreamResult {
  streamUrl: string | null;
  sdUrl: string | null;
  fallback: boolean;
}

const clientStreamCache = new Map<string, Promise<StreamResult>>();

export function prefetchReelStream(url: string): Promise<StreamResult> {
  const existing = clientStreamCache.get(url);
  if (existing) return existing;

  const promise = fetch(`/api/reels/stream?url=${encodeURIComponent(url)}`)
    .then((r) => r.json())
    .then((data): StreamResult => ({
      streamUrl: data?.streamUrl ?? null,
      sdUrl: data?.sdUrl ?? null,
      fallback: !data?.streamUrl,
    }))
    .catch((): StreamResult => ({
      streamUrl: null,
      sdUrl: null,
      fallback: true,
    }));

  clientStreamCache.set(url, promise);
  // Clear client cache after 12 minutes (before fbcdn signed URLs expire)
  setTimeout(() => {
    if (clientStreamCache.get(url) === promise) {
      clientStreamCache.delete(url);
    }
  }, 12 * 60 * 1000);

  return promise;
}

interface FacebookReelPlayerProps {
  reelId: string;
  url: string;
  title?: string;
  preferredMuted: boolean;
  isDragging?: boolean;
  autoAdvance?: boolean;
  onEnded?: () => void;
  onMutedStateChange?: (isMuted: boolean) => void;
}

export default function FacebookReelPlayer({
  reelId,
  url,
  title,
  preferredMuted,
  isDragging = false,
  autoAdvance = false,
  onEnded,
  onMutedStateChange,
}: FacebookReelPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const preferredMutedRef = useRef(preferredMuted);

  const [src, setSrc] = useState<string | null>(null);
  const [sdFallbackUrl, setSdFallbackUrl] = useState<string | null>(null);
  const [useIframeFallback, setUseIframeFallback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [blockedUnmute, setBlockedUnmute] = useState(false);
  const [progress, setProgress] = useState(0);

  // Resolve direct MP4 stream URL via /api/reels/stream
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setUseIframeFallback(false);
    setSrc(null);
    setSdFallbackUrl(null);
    setIsPaused(false);
    setBlockedUnmute(false);
    setProgress(0);

    prefetchReelStream(url).then((result) => {
      if (cancelled) return;
      if (result.streamUrl) {
        setSrc(result.streamUrl);
        setSdFallbackUrl(result.sdUrl && result.sdUrl !== result.streamUrl ? result.sdUrl : null);
      } else {
        setUseIframeFallback(true);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [url]);

  // Keep muted state in sync when user toggles sound button
  useEffect(() => {
    preferredMutedRef.current = preferredMuted;
    const video = videoRef.current;
    if (!video) return;
    video.muted = preferredMuted;
    if (!preferredMuted) {
      video.volume = 1;
      setBlockedUnmute(false);
      if (video.paused && !isPaused) {
        video.play().catch(() => {});
      }
    }
    onMutedStateChange?.(video.muted);
  }, [preferredMuted, isPaused, onMutedStateChange]);

  // Attempt immediate unmuted autoplay once the MP4 src is loaded
  useEffect(() => {
    const video = videoRef.current;
    if (!src || !video) return;

    let cancelled = false;

    const startPlayback = async () => {
      if (cancelled || !video) return;
      video.volume = 1;
      video.muted = preferredMutedRef.current;

      try {
        await video.play();
        if (cancelled) return;
        setLoading(false);
        setIsPaused(false);
        setBlockedUnmute(false);
        onMutedStateChange?.(video.muted);
      } catch {
        // Browser blocked unmuted autoplay (e.g. fresh page load without prior click).
        // Immediately fall back to muted autoplay so video plays right away,
        // and show the one-tap "Дуу нээх" pill.
        if (cancelled) return;
        try {
          video.muted = true;
          await video.play();
          if (cancelled) return;
          setLoading(false);
          setIsPaused(false);
          setBlockedUnmute(!preferredMutedRef.current);
          onMutedStateChange?.(true);
        } catch {
          if (!cancelled) {
            setLoading(false);
            setIsPaused(true);
          }
        }
      }
    };

    startPlayback();

    return () => {
      cancelled = true;
      video.pause();
    };
  }, [src, onMutedStateChange]);

  // If browser blocked unmuted autoplay, unlock sound on the very first pointer/key gesture
  useEffect(() => {
    if (!blockedUnmute || preferredMuted) return;
    const unlock = () => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = false;
      video.volume = 1;
      video.play().catch(() => {});
      setBlockedUnmute(false);
      onMutedStateChange?.(false);
    };
    window.addEventListener("pointerdown", unlock, { once: true, capture: true });
    window.addEventListener("keydown", unlock, { once: true, capture: true });
    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
    };
  }, [blockedUnmute, preferredMuted, onMutedStateChange]);

  const handleVideoClick = () => {
    if (isDragging) return;
    const video = videoRef.current;
    if (!video) return;

    // If audio was blocked, first tap unmutes without pausing
    if (blockedUnmute && !preferredMutedRef.current) {
      video.muted = false;
      video.volume = 1;
      video.play().catch(() => {});
      setBlockedUnmute(false);
      onMutedStateChange?.(false);
      return;
    }

    if (video.paused) {
      video.muted = preferredMutedRef.current;
      video.volume = 1;
      video.play().catch(() => {});
      setIsPaused(false);
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  const handleVideoError = () => {
    if (sdFallbackUrl && src !== sdFallbackUrl) {
      setSrc(sdFallbackUrl);
      setSdFallbackUrl(null);
      return;
    }
    setUseIframeFallback(true);
    setLoading(false);
  };

  if (useIframeFallback) {
    return (
      <iframe
        src={buildFacebookEmbedUrl(url, { autoplay: true })}
        className="w-full h-full border-0"
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        allowFullScreen
        scrolling="no"
        title={title || `Facebook Reel ${reelId}`}
      />
    );
  }

  return (
    <div
      className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden cursor-pointer"
      onClick={handleVideoClick}
    >
      {src && (
        <video
          ref={videoRef}
          src={src}
          className="w-full h-full object-cover"
          playsInline
          loop={!autoAdvance}
          preload="auto"
          onCanPlay={() => setLoading(false)}
          onPlaying={() => {
            setLoading(false);
            setIsPaused(false);
          }}
          onPause={() => setIsPaused(true)}
          onEnded={() => {
            if (autoAdvance) onEnded?.();
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration > 0) {
              setProgress((v.currentTime / v.duration) * 100);
            }
          }}
          onError={handleVideoError}
        />
      )}

      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-950/80 pointer-events-none">
          <div className="text-3xl animate-pulse">🎞️</div>
          <p className="text-xs font-bold text-white/60">Ачаалж байна...</p>
        </div>
      )}

      {/* Center Play icon when paused */}
      {isPaused && !loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/25 pointer-events-none">
          <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md border border-white/25 flex items-center justify-center text-white text-2xl pl-1 shadow-xl">
            ▶
          </div>
        </div>
      )}

      {/* Unmute pill only if browser blocked unmuted autoplay before first interaction */}
      {blockedUnmute && !preferredMuted && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            const video = videoRef.current;
            if (!video) return;
            video.muted = false;
            video.volume = 1;
            video.play().catch(() => {});
            setBlockedUnmute(false);
            onMutedStateChange?.(false);
          }}
          className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-4 py-2 rounded-full bg-black/75 backdrop-blur-md border border-white/25 text-white text-xs font-black shadow-xl active:scale-95 transition-transform animate-bounce"
        >
          <span>🔇</span>
          <span>Дуу нээх</span>
        </button>
      )}

      {/* Subtle Reels progress bar at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/15 pointer-events-none">
        <div
          className="h-full bg-white/85 transition-[width] duration-150 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
