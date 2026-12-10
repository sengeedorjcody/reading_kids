"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { COURSES, type Turn } from "@/data/driving/courses";

type Mode = "watch" | "practice";

const SPEEDS = [
  { label: "Удаан", px: 130 },
  { label: "Дунд", px: 260 },
  { label: "Хурдан", px: 520 },
];

const TURN_LABEL: Record<Turn, { arrow: string; ja: string; mn: string }> = {
  L: { arrow: "←", ja: "左折", mn: "Зүүн" },
  S: { arrow: "↑", ja: "直進", mn: "Чигээрээ" },
  R: { arrow: "→", ja: "右折", mn: "Баруун" },
};

const TURN_TIP: Record<Turn, string> = {
  L: "30 м-ийн өмнө зүүн дохио → толь, зүүн ард хараа шалгах → замын зүүн зах руу ойртож удаанаар эргэх",
  S: "Уулзвар, гарцад ойртохдоо хурдаа сааруулж баруун, зүүн талаа шалгах",
  R: "30 м-ийн өмнө баруун дохио → толь, баруун ард хараа шалгах → төв шугам руу ойртож удаанаар эргэх",
};

export default function CoursePage() {
  const [no, setNo] = useState(1);
  const [mode, setMode] = useState<Mode>("watch");
  const [dist, setDist] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [zoom, setZoom] = useState(true);
  const [showRoute, setShowRoute] = useState(false);
  const [asking, setAsking] = useState<number | null>(null); // index of the stop being asked
  const [wrongPick, setWrongPick] = useState<Turn | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const nextStop = useRef(0);
  const distRef = useRef(0);

  const course = COURSES.find((c) => c.no === no)!;

  const path = useMemo(() => {
    const cum = [0];
    const p = course.points;
    for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const stops = p.flatMap((pt, i) => (pt[2] ? [{ at: cum[i], turn: pt[2], note: pt[3] }] : []));
    return { cum, total: cum[cum.length - 1], stops };
  }, [course]);

  function reset() {
    setPlaying(false);
    distRef.current = 0;
    setDist(0);
    nextStop.current = 0;
    setAsking(null);
    setWrongPick(null);
    setMistakes(0);
  }

  useEffect(reset, [no, mode]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let d = distRef.current + dt * SPEEDS[speed].px;
      const stop = path.stops[nextStop.current];
      if (mode === "practice" && stop && d >= stop.at) {
        d = stop.at;
        setAsking(nextStop.current);
        setPlaying(false);
      } else if (d >= path.total) {
        d = path.total;
        setPlaying(false);
      } else {
        raf = requestAnimationFrame(tick);
      }
      // Watch mode just counts passed stops so the banner shows the upcoming one.
      while (mode === "watch" && path.stops[nextStop.current] && d > path.stops[nextStop.current].at + 60) nextStop.current++;
      distRef.current = d;
      setDist(d);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, mode, path]);

  function answer(t: Turn) {
    if (asking === null) return;
    if (t !== path.stops[asking].turn) {
      if (!wrongPick) setMistakes((m) => m + 1);
      setWrongPick(t);
      return;
    }
    setWrongPick(null);
    setAsking(null);
    nextStop.current = asking + 1;
    setPlaying(true);
  }

  // Car position, heading and the part of the route already driven.
  const p = course.points;
  let i = 1;
  while (i < p.length - 1 && path.cum[i] < dist) i++;
  const seg = path.cum[i] - path.cum[i - 1] || 1;
  const f = Math.min(1, Math.max(0, (dist - path.cum[i - 1]) / seg));
  const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f;
  const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f;
  const angle = (Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) * 180) / Math.PI;
  const driven = [...p.slice(0, i).map((q) => `${q[0]},${q[1]}`), `${x},${y}`].join(" ");

  const vw = zoom ? course.width / 2.6 : course.width;
  const vh = zoom ? course.height / 2.6 : course.height;
  const vx = zoom ? Math.min(course.width - vw, Math.max(0, x - vw / 2)) : 0;
  const vy = zoom ? Math.min(course.height - vh, Math.max(0, y - vh / 2)) : 0;

  const done = dist >= path.total;
  const upcoming = path.stops[asking ?? nextStop.current];

  return (
    <div className="min-h-screen px-4 py-4 pb-24 max-w-xl mx-auto text-white">
      <Link href="/driving-test" className="font-mn text-white/60 text-sm font-bold">← Буцах</Link>
      <h1 className="text-2xl font-black mt-2">🚙 技能確認コース</h1>
      <p className="font-mn text-white/60 text-sm font-bold mb-3">Жолоодлогын дадлагын маршрут (普通・準中型)</p>

      <div className="grid grid-cols-3 gap-2 mb-2">
        {COURSES.map((c) => (
          <button
            key={c.no}
            onClick={() => setNo(c.no)}
            className={`rounded-2xl py-2.5 font-black ${c.no === no ? "bg-white text-slate-800" : "bg-white/10"}`}
          >
            No.{c.no}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 mb-3">
        {([["watch", "👀 Маршрут үзэх"], ["practice", "🎯 Цээжлэх дасгал"]] as const).map(([m, label]) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`font-mn rounded-2xl py-2.5 text-sm font-black ${mode === m ? "bg-gradient-to-r from-orange-500 to-rose-500" : "bg-white/10"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl overflow-hidden bg-white">
        <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="block w-full" style={{ aspectRatio: `${course.width} / ${course.height}` }}>
          <image href={course.image} width={course.width} height={course.height} preserveAspectRatio="none" />
          {showRoute && (
            <polyline points={p.map((q) => `${q[0]},${q[1]}`).join(" ")} fill="none" stroke="#0ea5e9" strokeWidth={7} opacity={0.4} strokeLinejoin="round" />
          )}
          <polyline points={driven} fill="none" stroke="#f43f5e" strokeWidth={10} opacity={0.75} strokeLinejoin="round" strokeLinecap="round" />
          <g transform={`translate(${x} ${y}) rotate(${angle})`}>
            <rect x={-28} y={-16} width={56} height={32} rx={9} fill="#2563eb" stroke="#fff" strokeWidth={4} />
            <path d="M 6 -10 L 22 0 L 6 10 Z" fill="#fff" />
          </g>
        </svg>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 mt-2 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-orange-400 to-rose-500" style={{ width: `${(dist / path.total) * 100}%` }} />
      </div>

      {done ? (
        <div className="font-mn mt-3 rounded-2xl bg-white/10 p-4 text-center font-black">
          🏁 発着点-д буцаж ирлээ!
          {mode === "practice" && <div className="text-sm text-white/70 mt-1">Алдсан эргэлт: {mistakes} / {path.stops.length}</div>}
        </div>
      ) : asking !== null ? (
        <div className="mt-3 rounded-2xl bg-white/10 p-4">
          <div className="font-mn font-black mb-2">
            Одоо аль тийш явах вэ?{upcoming?.note ? ` · ${upcoming.note}` : ""}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(["L", "S", "R"] as Turn[]).map((t) => (
              <button
                key={t}
                onClick={() => answer(t)}
                className={`rounded-xl py-3 font-black active:scale-95 transition-transform ${wrongPick === t ? "bg-red-500" : "bg-white text-slate-800"}`}
              >
                <span className="block text-2xl leading-none">{TURN_LABEL[t].arrow}</span>
                <span className="font-mn block text-xs mt-1">{TURN_LABEL[t].mn} · {TURN_LABEL[t].ja}</span>
              </button>
            ))}
          </div>
          {wrongPick && <p className="font-mn text-red-300 text-sm font-bold mt-2">Буруу байна, дахин сонго.</p>}
        </div>
      ) : (
        mode === "watch" && upcoming && (
          <div className="mt-3 rounded-2xl bg-white/10 p-4">
            <div className="font-mn font-black">
              Дараагийн: {TURN_LABEL[upcoming.turn].arrow} {TURN_LABEL[upcoming.turn].mn} ({TURN_LABEL[upcoming.turn].ja})
              {upcoming.note ? ` · ${upcoming.note}` : ""}
            </div>
            <p className="font-mn text-white/60 text-xs font-bold mt-1 leading-relaxed">{TURN_TIP[upcoming.turn]}</p>
          </div>
        )
      )}

      <div className="flex gap-2 mt-3">
        <button
          onClick={() => {
            if (done) reset();
            setPlaying((v) => !v);
          }}
          disabled={asking !== null}
          className="font-mn flex-1 rounded-2xl py-3 font-black bg-gradient-to-r from-orange-500 to-rose-500 disabled:opacity-40 active:scale-95 transition-transform"
        >
          {playing ? "⏸ Түр зогсоох" : done ? "↻ Дахин" : "▶ Явах"}
        </button>
        <button onClick={reset} className="font-mn rounded-2xl px-5 py-3 font-black bg-white/10 active:scale-95 transition-transform">
          Эхнээс
        </button>
      </div>
      <div className="flex gap-2 mt-2 text-xs font-black">
        <button onClick={() => setSpeed((s) => (s + 1) % SPEEDS.length)} className="font-mn flex-1 rounded-xl py-2 bg-white/10">
          Хурд: {SPEEDS[speed].label}
        </button>
        <button onClick={() => setZoom((v) => !v)} className="font-mn flex-1 rounded-xl py-2 bg-white/10">
          {zoom ? "🗺 Бүтэн зураг" : "🔍 Машиныг дагах"}
        </button>
        {mode === "watch" && (
          <button onClick={() => setShowRoute((v) => !v)} className="font-mn flex-1 rounded-xl py-2 bg-white/10">
            {showRoute ? "Маршрут нуух" : "Бүтэн маршрут"}
          </button>
        )}
      </div>
    </div>
  );
}
