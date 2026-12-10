"use client";

import { useRouter } from "next/navigation";
import { KARAOKE_SONGS } from "@/data/karaokeSongs";

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.round(totalSeconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function KaraokeListPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950/60 to-slate-950 pb-28">
      <div className="px-5 pt-6 pb-5 max-w-4xl mx-auto w-full flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg shadow-pink-500/25 flex-shrink-0">
          🎤
        </div>
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Karaoke</h1>
          <p className="font-mn text-sm text-purple-200/70 mt-0.5">
            Дуу дагаж дуулангаа япон хэл, орчуулга сур
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-5 max-w-4xl mx-auto w-full">
        {KARAOKE_SONGS.map((song) => (
          <button
            key={song.id}
            onClick={() => router.push(`/karaoke/${song.id}`)}
            className="group flex flex-col rounded-3xl overflow-hidden shadow-xl active:scale-[0.98] transition-all text-left hover:border-pink-400/40"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div className="relative w-full aspect-video bg-black overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.ytimg.com/vi/${song.youtubeId}/hqdefault.jpg`}
                alt={song.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg text-[11px] font-bold text-white bg-black/70 backdrop-blur-sm">
                {formatDuration(song.durationSeconds)}
              </span>
              <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-pink-100 bg-pink-500/80 backdrop-blur-sm">
                🎤 {song.artist}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="text-base font-black text-white leading-snug">
                  {song.title}{" "}
                  <span className="text-pink-300/80 font-bold text-sm">
                    ({song.titleRomaji})
                  </span>
                </h2>
                <p className="font-mn text-xs text-purple-200/70 mt-0.5">{song.titleMn}</p>
              </div>

              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/10">
                <span className="font-mn text-[11px] text-white/50 font-semibold">
                  {song.lyrics.length} мөр
                </span>
                <div className="flex items-center gap-1 text-[10px] font-bold">
                  <span className="px-1.5 py-0.5 rounded bg-white/10 text-white/80">JP</span>
                  <span className="px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-200">RO</span>
                  <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200">EN</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200">MN</span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
