"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSpeech } from "@/hooks/useSpeech";
import { hazardImageUrl } from "@/data/drivingTest";
import { HAZARD, type HazardQuestion } from "@/data/driving/hazard";
import { TEXT_SIZE_CLASSES, TEXT_SIZES, useLangPrefs } from "@/hooks/useLangPrefs";
import QuitDialog, { useBackGuard } from "@/components/QuitDialog";
import { LoaderOverlay } from "@/components/NavigationLoader";
import QuestionImage from "@/components/QuestionImage";

type Screen = "intro" | "quiz" | "result";
// A question's three picks: undefined = not answered yet.
type Picks = (boolean | undefined)[];

const MARKS = ["①", "②", "③"];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function allRight(q: HazardQuestion, picks: Picks | undefined) {
  return !!picks && q.statements.every((s, i) => picks[i] === s.answer);
}

export default function HazardPage() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [questions, setQuestions] = useState<HazardQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<Picks>([undefined, undefined, undefined]);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<Record<number, Picks>>({});
  const { showJa, setShowJa, showRomaji, setShowRomaji, showMn, setShowMn, showEn, setShowEn, textSize, stepTextSize } = useLangPrefs();
  const ts = TEXT_SIZE_CLASSES[textSize];
  const { speak, stop } = useSpeech();
  const topRef = useRef<HTMLDivElement>(null);
  const [quitOpen, setQuitOpen] = useState(false);
  const [startingTest, setStartingTest] = useState(false);
  const startTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (startTimerRef.current) clearTimeout(startTimerRef.current);
    };
  }, []);

  useBackGuard(screen === "quiz", () => setQuitOpen(true));
  useEffect(() => {
    if (screen !== "quiz") setQuitOpen(false);
  }, [screen]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, [idx, screen]);

  function start(list: HazardQuestion[]) {
    if (list.length === 0 || startingTest) return;
    setStartingTest(true);
    const firstImg = hazardImageUrl(list[0].no);
    let done = false;
    const enter = () => {
      if (done) return;
      done = true;
      if (startTimerRef.current) {
        clearTimeout(startTimerRef.current);
        startTimerRef.current = null;
      }
      setQuestions(list);
      setIdx(0);
      setPicks([undefined, undefined, undefined]);
      setChecked(false);
      setResults({});
      setStartingTest(false);
      setScreen("quiz");
    };
    if (firstImg && typeof window !== "undefined") {
      const img = new window.Image();
      img.onload = enter;
      img.onerror = enter;
      img.src = firstImg;
      startTimerRef.current = setTimeout(enter, 450);
    } else {
      startTimerRef.current = setTimeout(enter, 220);
    }
  }

  function pick(i: number, value: boolean) {
    if (checked) return;
    setPicks((p) => p.map((x, k) => (k === i ? value : x)));
  }

  function check() {
    if (picks.some((p) => p === undefined)) return;
    const q = questions[idx];
    setResults((r) => ({ ...r, [q.no]: picks }));
    setChecked(true);
  }

  // Jump to question `i`, restoring its picks if it was already answered.
  function goTo(i: number) {
    stop();
    const r = results[questions[i].no];
    setIdx(i);
    setPicks(r ?? [undefined, undefined, undefined]);
    setChecked(!!r);
  }

  function next() {
    stop();
    if (idx + 1 >= questions.length) {
      setScreen("result");
      return;
    }
    goTo(idx + 1);
  }

  function prev() {
    if (idx > 0) goTo(idx - 1);
  }

  const wheelLockRef = useRef(0);

  useEffect(() => {
    if (screen !== "quiz" || quitOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key;
      const kc = e.keyCode;
      if (
        k === "ArrowRight" || k === "Right" || k === "ArrowDown" || k === "Down" ||
        k === "PageDown" || k === "ChannelDown" || k === "MediaTrackNext" ||
        kc === 39 || kc === 40 || kc === 34
      ) {
        e.preventDefault();
        next();
      } else if (
        k === "ArrowLeft" || k === "Left" || k === "ArrowUp" || k === "Up" ||
        k === "PageUp" || k === "ChannelUp" || k === "MediaTrackPrevious" ||
        kc === 37 || kc === 38 || kc === 33
      ) {
        e.preventDefault();
        prev();
      } else if (k === "Enter" || k === " ") {
        e.preventDefault();
        if (checked) next();
        else check();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 20 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      let el = e.target as HTMLElement | null;
      while (el && el !== document.body) {
        if (el.scrollHeight > el.clientHeight + 2) {
          const style = window.getComputedStyle(el);
          if (style.overflowY === "auto" || style.overflowY === "scroll") {
            const atTop = el.scrollTop <= 0;
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
            if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
          }
        }
        el = el.parentElement;
      }
      const now = Date.now();
      if (now - wheelLockRef.current < 350) return;
      wheelLockRef.current = now;
      e.preventDefault();
      if (e.deltaY > 0) next();
      else prev();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKey, { capture: true });
      window.removeEventListener("wheel", onWheel);
    };
  });

  // ── Intro ───────────────────────────────────────────────────────────
  if (screen === "intro") {
    return (
      <div className="min-h-screen px-4 py-6 max-w-xl mx-auto text-white">
        {startingTest && <LoaderOverlay message="Шалгалт бэлдэж байна..." />}
        <Link href="/driving-test" className="text-white/60 text-sm font-bold">← Буцах</Link>
        <h1 className="text-2xl font-black mt-3">⚠️ 危険予測問題</h1>
        <p className="text-white/60 text-sm font-bold mb-5">Аюул таамаглах асуулт · Hazard prediction</p>

        <div className="rounded-3xl bg-white/10 p-5 mb-4 text-sm leading-relaxed font-bold">
          <p>Зургийг хараад жолоодлогын нөхцөлийг төсөөлнө. Асуулт бүрт ①②③ гэсэн 3 дүгнэлт байна.</p>
          <p className="mt-2 text-white/70">
            Дүгнэлт бүрийг 正 (○ зөв) эсвэл 誤 (× буруу) гэж тэмдэглэнэ. 3 дүгнэлтийн <span className="text-amber-300">бүгдийг</span> зөв
            тэмдэглэсэн үед л асуулт зөв гэж тооцогдоно.
          </p>
          <p className="mt-2 text-white/50 text-xs">The question counts only when all three judgments are correct.</p>
        </div>

        <button
          onClick={() => start(HAZARD)}
          className="w-full text-left rounded-3xl p-5 mb-3 bg-gradient-to-r from-orange-500 to-rose-500 active:scale-[0.98] transition-transform"
        >
          <div className="font-black text-lg">▶ Дарааллаар нь</div>
          <div className="text-white/90 text-sm font-bold">{HAZARD.length} асуулт</div>
        </button>
        <button
          onClick={() => start(shuffle(HAZARD))}
          className="w-full text-left rounded-3xl p-5 bg-white/10 active:scale-[0.98] transition-transform"
        >
          <div className="font-black text-lg">🔀 Санамсаргүй дараалал</div>
          <div className="text-white/70 text-sm font-bold">{HAZARD.length} асуулт</div>
        </button>
      </div>
    );
  }

  // ── Result ──────────────────────────────────────────────────────────
  if (screen === "result") {
    const total = questions.length;
    const correct = questions.filter((x) => allRight(x, results[x.no])).length;
    const wrong = questions.filter((x) => !allRight(x, results[x.no]));
    return (
      <div className="min-h-screen px-4 py-6 max-w-xl mx-auto text-white">
        {startingTest && <LoaderOverlay message="Шалгалт бэлдэж байна..." />}
        <div className="text-center mb-5">
          <div className="text-5xl mb-2">{correct === total ? "🎉" : "💪"}</div>
          <div className="text-4xl font-black">{correct} / {total}</div>
          <div className="text-white/70 font-bold">3 дүгнэлт бүгд зөв байсан асуултын тоо</div>
        </div>

        {wrong.length > 0 && (
          <>
            <h2 className="font-black mb-2">Алдсан асуултууд ({wrong.length})</h2>
            <div className="grid gap-2 mb-5">
              {wrong.map((w) => (
                <div key={w.no} className="rounded-2xl bg-white text-slate-800 p-4">
                  <div className="text-xs font-black text-slate-400 mb-1">{w.no}問</div>
                  <p className="font-bold leading-relaxed">{w.ja}</p>
                  {showRomaji && w.romaji && <p className="text-sm text-sky-700 mt-1 leading-relaxed">{w.romaji}</p>}
                  <p className="font-mn text-sm text-slate-500 mt-1">{w.mn}</p>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="flex gap-2">
          <Link
            href="/driving-test"
            className="flex-1 text-center rounded-2xl py-3 font-black bg-white/10 active:scale-95 transition-transform"
          >
            Цэс
          </Link>
          <button
            onClick={() => start(wrong.length > 0 ? wrong : shuffle(HAZARD))}
            className="flex-1 rounded-2xl py-3 font-black bg-gradient-to-r from-orange-500 to-rose-500 active:scale-95 transition-transform"
          >
            {wrong.length > 0 ? "Алдсанаа давтах" : "Дахин бодох"}
          </button>
        </div>
      </div>
    );
  }

  // ── Quiz ────────────────────────────────────────────────────────────
  const q = questions[idx];
  const img = hazardImageUrl(q.no);
  const ok = checked && allRight(q, picks);
  const ready = picks.every((p) => p !== undefined);

  return (
    <div className="min-h-screen lg:h-[100dvh] lg:overflow-hidden flex flex-col px-4 py-4 lg:px-6 lg:py-4 max-w-xl lg:max-w-6xl mx-auto text-white">
      <div ref={topRef} />
      {quitOpen && (
        <QuitDialog
          onContinue={() => setQuitOpen(false)}
          onQuit={() => {
            stop();
            setQuitOpen(false);
            setScreen("intro");
          }}
          onRestart={() => {
            stop();
            setQuitOpen(false);
            start(questions);
          }}
        />
      )}
      <div className="flex items-center justify-between mb-2 shrink-0">
        <button
          onClick={() => {
            stop();
            setScreen("intro");
          }}
          className="font-mn text-white/60 text-sm font-bold"
        >
          ✕ Гарах
        </button>
        <span className="text-white/60 text-sm font-black">{idx + 1} / {questions.length}</span>
        <div className="flex gap-1 items-center">
          <button
            onClick={() => stepTextSize(-1)}
            disabled={textSize === TEXT_SIZES[0]}
            aria-label="Үсэг жижигрүүлэх"
            className="text-xs font-black px-2 py-1 rounded-full bg-white/10 text-white/80 disabled:opacity-30 active:scale-95"
          >
            A-
          </button>
          <button
            onClick={() => stepTextSize(1)}
            disabled={textSize === TEXT_SIZES[TEXT_SIZES.length - 1]}
            aria-label="Үсэг томруулах"
            className="text-xs font-black px-2 py-1 rounded-full bg-white/10 text-white/80 disabled:opacity-30 active:scale-95 mr-1"
          >
            A+
          </button>
          {([["JP", showJa, setShowJa], ["Romaji", showRomaji, setShowRomaji], ["MN", showMn, setShowMn], ["EN", showEn, setShowEn]] as const).map(([label, on, set]) => (
            <button
              key={label}
              onClick={() => set((v) => !v)}
              className={`text-xs font-black px-2.5 py-1 rounded-full ${on ? "bg-white text-slate-800" : "bg-white/10 text-white/70"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 mb-3 overflow-hidden shrink-0">
        <div
          className="h-full bg-gradient-to-r from-orange-400 to-rose-500 transition-all"
          style={{ width: `${((idx + (checked ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 lg:gap-5">
        {/* Left column on large screens: scene card + explanation */}
        <div className="flex flex-col lg:col-span-6 lg:min-h-0">
          <div className="mb-3 flex gap-2 shrink-0 lg:hidden">
            <button
              onClick={prev}
              disabled={idx === 0}
              aria-label="Өмнөх асуулт"
              className="font-mn rounded-2xl px-5 py-3 font-black bg-white/10 disabled:opacity-30 active:scale-95 transition-transform"
            >
              ← Өмнөх
            </button>
            <button
              onClick={next}
              className={`font-mn flex-1 rounded-2xl py-3 font-black active:scale-95 transition-transform ${checked || idx + 1 >= questions.length ? "bg-gradient-to-r from-orange-500 to-rose-500" : "bg-white/10"}`}
            >
              {idx + 1 >= questions.length ? "Дүн харах" : "Дараагийн →"}
            </button>
          </div>

          <div className="rounded-3xl bg-white text-slate-800 p-5 lg:p-4 shadow-xl lg:overflow-y-auto lg:min-h-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black text-slate-400">危険予測 · {q.no}問</span>
              <button
                onClick={() => speak(q.ja)}
                aria-label="Унших"
                className="w-9 h-9 rounded-full bg-slate-100 active:scale-90 transition-transform"
              >
                🔊
              </button>
            </div>
            {img && <QuestionImage src={img} />}
            {showJa && <p className={`${ts.ja} font-bold leading-relaxed`}>{q.ja}</p>}
            {showRomaji && q.romaji && <p className={`${ts.sub} text-sky-700 mt-2 lg:mt-1 leading-relaxed font-medium`}>{q.romaji}</p>}
            {showMn && <p className={`font-mn ${ts.sub} text-slate-500 mt-2 lg:mt-1 leading-relaxed`}>{q.mn}</p>}
            {showEn && <p className={`${ts.sub} text-slate-400 mt-1 leading-relaxed`}>{q.en}</p>}
          </div>

          {checked && (
            <div className="hidden lg:block mt-3 rounded-2xl bg-white/10 p-3 lg:overflow-y-auto lg:min-h-0">
              <div className={`font-black text-sm mb-1 ${ok ? "text-green-300" : "text-red-300"}`}>
                {ok ? "✅ Бүгд зөв!" : "❌ Алдаа байна — ногоон нь зөв хариулт"}
              </div>
              {q.explainJa ? (
                <p className={`${ts.explain} leading-relaxed`}>
                  {showJa && q.explainJa}
                  {showRomaji && q.explainRomaji && <span className="block text-sky-200 mt-1">{q.explainRomaji}</span>}
                  {showMn && q.explainMn && <span className="font-mn block text-white/60 mt-1">{q.explainMn}</span>}
                  {showEn && q.explainEn && <span className="block text-white/50 mt-1">{q.explainEn}</span>}
                </p>
              ) : (
                <p className={`${ts.explain} text-white/50`}>Энэ асуултад тусгай тайлбар байхгүй.</p>
              )}
            </div>
          )}
        </div>

        {/* Right column on large screens: prev/next + 3 statements + check/next */}
        <div className="flex flex-col lg:col-span-6 lg:min-h-0">
          <div className="hidden lg:flex mb-2.5 gap-2 shrink-0">
            <button
              onClick={prev}
              disabled={idx === 0}
              aria-label="Өмнөх асуулт"
              className="font-mn rounded-2xl px-5 py-2.5 font-black bg-white/10 disabled:opacity-30 active:scale-95 transition-transform"
            >
              ← Өмнөх
            </button>
            <button
              onClick={next}
              className={`font-mn flex-1 rounded-2xl py-2.5 font-black active:scale-95 transition-transform ${checked || idx + 1 >= questions.length ? "bg-gradient-to-r from-orange-500 to-rose-500" : "bg-white/10"}`}
            >
              {idx + 1 >= questions.length ? "Дүн харах" : "Дараагийн →"}
            </button>
          </div>

          <div className="grid gap-3 lg:gap-2 mt-4 lg:mt-0 lg:flex-1 lg:min-h-0 lg:overflow-y-auto">
            {q.statements.map((s, i) => {
              const p = picks[i];
              const right = checked && p === s.answer;
              const wrong = checked && p !== s.answer;
              return (
                <div
                  key={i}
                  className={`rounded-2xl p-4 lg:p-3 ${right ? "bg-green-500/20 ring-2 ring-green-400" : wrong ? "bg-red-500/20 ring-2 ring-red-400" : "bg-white/10"}`}
                >
                  <div className="flex gap-2">
                    <span className="font-black text-lg lg:text-base leading-snug">{MARKS[i]}</span>
                    <div className={`flex-1 ${ts.sub} leading-relaxed`}>
                      {showJa && <p className="font-bold">{s.ja}</p>}
                      {showRomaji && s.romaji && <p className="text-sky-200 mt-1">{s.romaji}</p>}
                      {showMn && <p className="font-mn text-white/70 mt-1">{s.mn}</p>}
                      {showEn && <p className="text-white/50 mt-1">{s.en}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-3 lg:mt-2">
                    {([true, false] as const).map((v) => {
                      const picked = p === v;
                      let cls = picked ? "bg-sky-500 text-white" : "bg-white text-slate-800";
                      if (checked) {
                        if (v === s.answer) cls = "bg-green-500 text-white";
                        else if (picked) cls = "bg-red-500 text-white";
                        else cls = "bg-white/20 text-white/40";
                      }
                      return (
                        <button
                          key={String(v)}
                          onClick={() => pick(i, v)}
                          disabled={checked}
                          className={`rounded-xl py-2 lg:py-1.5 font-black text-lg lg:text-sm active:scale-95 transition-all ${cls}`}
                        >
                          <span className="block leading-tight">{v ? "正 ○" : "誤 ×"}</span>
                          <span className="block text-xs lg:text-[10px] font-bold opacity-70">{v ? "True" : "False"}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {checked && (
            <div className="lg:hidden mt-4 rounded-2xl bg-white/10 p-4">
              <div className={`font-black mb-1 ${ok ? "text-green-300" : "text-red-300"}`}>
                {ok ? "✅ Бүгд зөв!" : "❌ Алдаа байна — ногоон нь зөв хариулт"}
              </div>
              {q.explainJa ? (
                <p className={`${ts.explain} leading-relaxed`}>
                  {showJa && q.explainJa}
                  {showRomaji && q.explainRomaji && <span className="block text-sky-200 mt-1">{q.explainRomaji}</span>}
                  {showMn && q.explainMn && <span className="font-mn block text-white/60 mt-1">{q.explainMn}</span>}
                  {showEn && q.explainEn && <span className="block text-white/50 mt-1">{q.explainEn}</span>}
                </p>
              ) : (
                <p className={`${ts.explain} text-white/50`}>Энэ асуултад тусгай тайлбар байхгүй.</p>
              )}
            </div>
          )}

          {!checked ? (
            <button
              onClick={check}
              disabled={!ready}
              className="mt-4 lg:mt-2.5 shrink-0 rounded-2xl py-3.5 lg:py-2.5 font-black bg-gradient-to-r from-orange-500 to-rose-500 disabled:opacity-40 active:scale-95 transition-transform"
            >
              {ready ? "Шалгах" : "3 дүгнэлтийг бүгдийг сонгоно уу"}
            </button>
          ) : (
            <button
              onClick={next}
              className="mt-4 lg:mt-2.5 shrink-0 rounded-2xl py-3.5 lg:py-2.5 font-black bg-gradient-to-r from-orange-500 to-rose-500 active:scale-95 transition-transform"
            >
              {idx + 1 >= questions.length ? "Дүн харах" : "Дараагийн →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
