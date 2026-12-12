"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Renders a quiz question illustration with a centered spinner while loading.
 * Keyed by `src` so switching questions immediately hides the previous image
 * and shows the loader until the new image finishes loading.
 */
export default function QuestionImage({
  src,
  className = "",
  imgClassName = "",
}: {
  src: string;
  className?: string;
  imgClassName?: string;
}) {
  return <QuestionImageInner key={src} src={src} className={className} imgClassName={imgClassName} />;
}

function QuestionImageInner({
  src,
  className,
  imgClassName,
}: {
  src: string;
  className: string;
  imgClassName: string;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");
  const imgRef = useRef<HTMLImageElement>(null);

  // If the browser already has this image cached, reveal it immediately.
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete) {
      setStatus(el.naturalWidth > 0 ? "loaded" : "error");
    }
  }, [src]);

  if (status === "error") return null;

  return (
    <div
      className={`relative w-full rounded-2xl mb-3 overflow-hidden bg-slate-100 ${
        status === "loading" ? "aspect-video" : ""
      } ${className}`}
    >
      {status === "loading" && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-100"
          role="status"
          aria-label="Зураг ачаалж байна"
        >
          <div className="relative w-10 h-10">
            <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-orange-400 border-r-rose-500 animate-spin" />
          </div>
          <span className="font-mn text-xs font-bold text-slate-400">Зураг ачаалж байна...</span>
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt=""
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        className={`w-full block transition-opacity duration-200 ${
          status === "loaded" ? "opacity-100" : "opacity-0 absolute inset-0 h-full object-cover"
        } ${imgClassName}`}
      />
    </div>
  );
}
