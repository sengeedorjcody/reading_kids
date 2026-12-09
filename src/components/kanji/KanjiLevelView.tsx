"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { KanjiItem, KanjiLevel } from "@/constants/kanjiLevels";
import { useSpeech } from "@/hooks/useSpeech";
import { KANJI_STORAGE_KEY } from "./KanjiLevelsGrid";

type TabMode = "learn" | "swipe" | "quiz" | "write";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cleanReadingForSpeech(kunyomi: string): string {
  return kunyomi.split("/")[0].replace(/・/g, "").trim();
}

// ── 1. LEARN TAB ──────────────────────────────────────────────────────────────
function LearnTab({ items, speak }: { items: KanjiItem[]; speak: (t: string) => void }) {
  const [idx, setIdx] = useState(0);
  const current = items[idx];

  return (
    <div className="space-y-5">
      {/* 8-kanji quick selector strip */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {items.map((item, i) => (
          <button
            key={item.kanji}
            type="button"
            onClick={() => {
              setIdx(i);
              speak(cleanReadingForSpeech(item.kunyomi));
            }}
            className={`py-2.5 rounded-2xl border-2 font-black text-2xl transition-all active:scale-95 ${
              i === idx
                ? "bg-gradient-to-br from-orange-500 to-rose-500 border-white text-white shadow-lg scale-105"
                : "bg-white/10 border-white/10 text-white/80 hover:bg-white/20"
            }`}
            style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
          >
            {item.kanji}
          </button>
        ))}
      </div>

      {/* Main Detail Card */}
      <div
        className="rounded-3xl bg-white/10 border border-white/15 p-6 shadow-2xl space-y-6"
        style={{ backdropFilter: "blur(12px)" }}
      >
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Giant Kanji box */}
          <button
            type="button"
            onClick={() => speak(cleanReadingForSpeech(current.kunyomi))}
            className="relative w-44 h-44 rounded-3xl bg-white text-gray-900 flex flex-col items-center justify-center shadow-xl hover:scale-[1.02] active:scale-95 transition-transform shrink-0"
          >
            <span className="absolute top-2.5 right-3 text-[11px] font-black text-orange-500 bg-orange-50 px-2 py-0.5 rounded-lg">
              {current.strokes} かく
            </span>
            <span
              className="text-8xl font-black leading-none"
              style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
            >
              {current.kanji}
            </span>
            <span className="text-xs font-bold text-gray-400 mt-2">🔊 Tap to hear</span>
          </button>

          {/* Illustration + Meanings */}
          <div className="flex-1 w-full space-y-4 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {current.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={current.imageUrl}
                  alt={current.english}
                  className="w-24 h-24 rounded-2xl object-cover border-2 border-white/20 shadow-lg shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-5xl shrink-0">
                  {current.emoji}
                </div>
              )}
              <div>
                <h2 className="text-3xl font-black text-white">{current.mongolian}</h2>
                <p className="text-lg font-bold text-orange-300">{current.english}</p>
                <p className="text-xs font-mono text-white/50 mt-0.5">{current.romaji}</p>
              </div>
            </div>

            {/* Readings */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => speak(cleanReadingForSpeech(current.kunyomi))}
                className="rounded-2xl bg-pink-500/20 border border-pink-400/40 p-3 text-left hover:bg-pink-500/30 transition-colors"
              >
                <div className="text-[10px] font-black uppercase tracking-wider text-pink-300">
                  くんよみ (Kun) 🔊
                </div>
                <div className="text-lg font-black text-white mt-0.5">{current.kunyomi}</div>
              </button>
              <button
                type="button"
                onClick={() => speak(current.onyomi.split("/")[0].trim())}
                className="rounded-2xl bg-sky-500/20 border border-sky-400/40 p-3 text-left hover:bg-sky-500/30 transition-colors"
              >
                <div className="text-[10px] font-black uppercase tracking-wider text-sky-300">
                  おんよみ (On) 🔊
                </div>
                <div className="text-lg font-black text-white mt-0.5">{current.onyomi}</div>
              </button>
            </div>
          </div>
        </div>

        {/* Example sentence */}
        <button
          type="button"
          onClick={() => speak(current.example)}
          className="w-full rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-4 text-left transition-colors"
        >
          <div className="text-xs font-bold text-amber-300 mb-1">💬 Жишээ өгүүлбэр · Example 🔊</div>
          <p className="text-lg font-bold text-white">{current.example}</p>
          <p className="text-xs text-white/50 mt-0.5">{current.exampleReading}</p>
        </button>

        {/* Compound words */}
        {current.compounds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-white/50 mr-1">🔗 Нийлмэл үг:</span>
            {current.compounds.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => speak(c.split("(")[0].trim())}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold border border-white/10 transition-colors"
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Prev / Next */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white font-bold text-sm transition-all"
          >
            ← Өмнөх
          </button>
          <span className="text-xs font-black text-white/50">
            {idx + 1} / {items.length}
          </span>
          <button
            type="button"
            disabled={idx === items.length - 1}
            onClick={() => setIdx((i) => Math.min(items.length - 1, i + 1))}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:opacity-90 disabled:opacity-30 text-white font-bold text-sm transition-all"
          >
            Дараах →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── 2. SWIPE FLASHCARD EXAM TAB ───────────────────────────────────────────────
function SwipeExamTab({
  items,
  levelNumber,
  nextLevel,
  speak,
  onComplete,
}: {
  items: KanjiItem[];
  levelNumber: number;
  nextLevel: number | null;
  speak: (t: string) => void;
  onComplete: () => void;
}) {
  const [deck, setDeck] = useState<KanjiItem[]>(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [round, setRound] = useState(1);
  const [missed, setMissed] = useState<KanjiItem[]>([]);
  const [knownCount, setKnownCount] = useState(0);
  const [phase, setPhase] = useState<"playing" | "roundSummary" | "done">("playing");

  const card = deck[index];

  const handleAnswer = (known: boolean) => {
    const nextMissed = known ? missed : [...missed, card];
    const nextKnown = known ? knownCount + 1 : knownCount;
    setMissed(nextMissed);
    setKnownCount(nextKnown);
    setFlipped(false);

    if (index + 1 < deck.length) {
      setIndex(index + 1);
    } else if (nextMissed.length === 0) {
      setPhase("done");
      onComplete();
    } else {
      setPhase("roundSummary");
    }
  };

  const startNextRound = () => {
    setDeck(shuffle(missed));
    setMissed([]);
    setIndex(0);
    setFlipped(false);
    setRound((r) => r + 1);
    setPhase("playing");
  };

  const restart = () => {
    setDeck(shuffle(items));
    setMissed([]);
    setKnownCount(0);
    setIndex(0);
    setFlipped(false);
    setRound(1);
    setPhase("playing");
  };

  if (phase === "done") {
    return (
      <div className="rounded-3xl bg-white/10 border border-emerald-400/40 p-8 text-center space-y-5 shadow-2xl">
        <div className="text-7xl">🏆</div>
        <h2 className="text-3xl font-black text-white">Level {levelNumber} Дууслаа!</h2>
        <p className="text-emerald-300 font-bold">
          Бүх 8 ханзыг амжилттай цээжиллээ! ({round} үе)
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={restart}
            className="px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-black text-sm"
          >
            🔁 Дахин эхлэх
          </button>
          {nextLevel && (
            <Link
              href={`/kanji/${nextLevel}`}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-sm shadow-lg"
            >
              Level {nextLevel} руу →
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (phase === "roundSummary") {
    return (
      <div className="rounded-3xl bg-white/10 border border-amber-400/40 p-8 text-center space-y-5 shadow-2xl">
        <div className="text-6xl">💪</div>
        <h2 className="text-2xl font-black text-white">Үе {round} дууслаа!</h2>
        <p className="text-white/70 font-bold">
          Дахин давтах {missed.length} ханз үлдлээ:
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {missed.map((m) => (
            <span
              key={m.kanji}
              className="px-3.5 py-2 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-200 font-black text-2xl"
              style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
            >
              {m.kanji}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={startNextRound}
          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-black text-base shadow-lg"
        >
          Үлдсэн {missed.length} ханзыг давтах →
        </button>
      </div>
    );
  }

  const pct = Math.round(((index) / deck.length) * 100);

  return (
    <div className="space-y-5 max-w-md mx-auto">
      <div className="flex items-center justify-between text-xs font-bold text-white/60">
        <span>Үе {round} · Round {round}</span>
        <span>
          {index + 1} / {deck.length}
        </span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-orange-400 to-pink-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Flip Card */}
      <div
        onClick={() => {
          setFlipped((f) => !f);
          speak(cleanReadingForSpeech(card.kunyomi));
        }}
        className="cursor-pointer select-none rounded-3xl bg-white text-gray-900 p-8 min-h-[320px] flex flex-col items-center justify-center text-center shadow-2xl border-4 border-white/60 active:scale-[0.98] transition-transform"
      >
        {!flipped ? (
          <>
            <span className="text-xs font-black text-orange-500 bg-orange-50 px-3 py-1 rounded-full mb-4">
              {card.strokes} かく
            </span>
            <div
              className="text-9xl font-black leading-none text-gray-900"
              style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
            >
              {card.kanji}
            </div>
            <p className="text-sm font-bold text-gray-400 mt-6">👆 Дарж хариуг харах · Tap to flip</p>
          </>
        ) : (
          <div className="space-y-3 w-full">
            {card.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={card.imageUrl}
                alt={card.english}
                className="w-24 h-24 rounded-2xl object-cover mx-auto shadow-md"
              />
            ) : (
              <div className="text-5xl">{card.emoji}</div>
            )}
            <div
              className="text-5xl font-black text-gray-900"
              style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
            >
              {card.kanji}
            </div>
            <div className="text-2xl font-black text-pink-600">{card.kunyomi}</div>
            <div className="text-xs font-bold text-sky-600">おん: {card.onyomi}</div>
            <div className="pt-2 border-t border-gray-100">
              <div className="text-xl font-black text-gray-800">{card.mongolian}</div>
              <div className="text-sm font-bold text-gray-500">{card.english}</div>
            </div>
            <p className="text-xs text-gray-500 bg-gray-50 rounded-xl p-2.5">{card.example}</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleAnswer(false)}
          className="py-4 rounded-2xl bg-rose-500/20 hover:bg-rose-500/35 border-2 border-rose-400/50 text-rose-200 font-black text-base active:scale-95 transition-all"
        >
          🔁 Дахин давтах
        </button>
        <button
          type="button"
          onClick={() => handleAnswer(true)}
          className="py-4 rounded-2xl bg-emerald-500/25 hover:bg-emerald-500/40 border-2 border-emerald-400/60 text-emerald-200 font-black text-base active:scale-95 transition-all"
        >
          ✅ Мэдсэн!
        </button>
      </div>
    </div>
  );
}

// ── 3. 4-CHOICE QUIZ TAB ──────────────────────────────────────────────────────
interface QuizQuestion {
  target: KanjiItem;
  mode: "kanji-to-meaning" | "meaning-to-kanji";
  options: KanjiItem[];
}

function buildQuizQuestions(items: KanjiItem[]): QuizQuestion[] {
  return shuffle(items).map((target, i) => {
    const distractors = shuffle(items.filter((x) => x.kanji !== target.kanji)).slice(0, 3);
    return {
      target,
      mode: i % 2 === 0 ? "kanji-to-meaning" : "meaning-to-kanji",
      options: shuffle([target, ...distractors]),
    };
  });
}

function QuizTab({
  items,
  levelNumber,
  nextLevel,
  speak,
  onComplete,
}: {
  items: KanjiItem[];
  levelNumber: number;
  nextLevel: number | null;
  speak: (t: string) => void;
  onComplete: () => void;
}) {
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildQuizQuestions(items));
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[qIdx];

  const handleChoose = (opt: KanjiItem) => {
    if (selected) return;
    setSelected(opt.kanji);
    const isCorrect = opt.kanji === q.target.kanji;
    if (isCorrect) {
      setScore((s) => s + 1);
      speak(cleanReadingForSpeech(q.target.kunyomi));
    }

    setTimeout(() => {
      if (qIdx + 1 < questions.length) {
        setQIdx((i) => i + 1);
        setSelected(null);
      } else {
        const finalScore = isCorrect ? score + 1 : score;
        setFinished(true);
        if (finalScore >= 6) {
          onComplete();
        }
      }
    }, 900);
  };

  const restart = () => {
    setQuestions(buildQuizQuestions(items));
    setQIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const passed = score >= 6;
    return (
      <div className="rounded-3xl bg-white/10 border border-white/15 p-8 text-center space-y-5 shadow-2xl max-w-md mx-auto">
        <div className="text-7xl">{passed ? "🎉" : "💪"}</div>
        <h2 className="text-3xl font-black text-white">
          {score} / {questions.length} зөв!
        </h2>
        <p className={`font-bold ${passed ? "text-emerald-300" : "text-amber-300"}`}>
          {passed
            ? `Баяр хүргэе! Level ${levelNumber} амжилттай дууслаа!`
            : "6-аас дээш зөв хариулж Level-ээ дуусгаарай!"}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={restart}
            className="px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-black text-sm"
          >
            🔁 Дахин өгөх
          </button>
          {passed && nextLevel && (
            <Link
              href={`/kanji/${nextLevel}`}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-sm shadow-lg"
            >
              Level {nextLevel} руу →
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      <div className="flex items-center justify-between text-xs font-bold text-white/60">
        <span>
          Асуулт {qIdx + 1} / {questions.length}
        </span>
        <span className="text-emerald-300 font-black">⭐ Оноо: {score}</span>
      </div>

      {/* Prompt Card */}
      <div className="rounded-3xl bg-white/10 border border-white/15 p-7 text-center space-y-3 shadow-xl">
        {q.mode === "kanji-to-meaning" ? (
          <>
            <p className="text-xs font-bold text-orange-300 uppercase tracking-wider">
              Энэ ямар ханз вэ?
            </p>
            <div
              className="text-8xl font-black text-white"
              style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
            >
              {q.target.kanji}
            </div>
          </>
        ) : (
          <>
            <p className="text-xs font-bold text-sky-300 uppercase tracking-wider">
              Тохирох ханзыг сонгоорой!
            </p>
            {q.target.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={q.target.imageUrl}
                alt={q.target.english}
                className="w-24 h-24 rounded-2xl object-cover mx-auto shadow-lg"
              />
            ) : (
              <div className="text-6xl">{q.target.emoji}</div>
            )}
            <div className="text-2xl font-black text-white">{q.target.mongolian}</div>
            <div className="text-sm font-bold text-white/60">
              {q.target.kunyomi} · {q.target.english}
            </div>
          </>
        )}
      </div>

      {/* 4 Options */}
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt) => {
          const isChosen = selected === opt.kanji;
          const isCorrect = opt.kanji === q.target.kanji;
          let style = "bg-white/10 border-white/15 text-white hover:bg-white/20";
          if (selected) {
            if (isCorrect) style = "bg-emerald-500/35 border-emerald-400 text-white scale-[1.02]";
            else if (isChosen) style = "bg-rose-500/35 border-rose-400 text-white";
            else style = "bg-white/5 border-white/10 text-white/40";
          }

          return (
            <button
              key={opt.kanji}
              type="button"
              disabled={Boolean(selected)}
              onClick={() => handleChoose(opt)}
              className={`rounded-2xl border-2 p-4 text-center transition-all active:scale-95 ${style}`}
            >
              {q.mode === "kanji-to-meaning" ? (
                <div>
                  <div className="text-lg font-black">{opt.mongolian}</div>
                  <div className="text-xs font-bold opacity-80 mt-0.5">
                    {opt.kunyomi} · {opt.english}
                  </div>
                </div>
              ) : (
                <span
                  className="text-5xl font-black leading-none"
                  style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
                >
                  {opt.kanji}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── 4. WRITE / TRACE TAB ──────────────────────────────────────────────────────
const PEN_COLORS = ["#111827", "#ef4444", "#2563eb", "#16a34a", "#9333ea"];

function WriteTab({ items, speak }: { items: KanjiItem[]; speak: (t: string) => void }) {
  const [idx, setIdx] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const [penColor, setPenColor] = useState(PEN_COLORS[0]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  const current = items[idx];

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 500;
    canvas.height = 500;
    clearCanvas();
  }, [clearCanvas]);

  useEffect(() => {
    clearCanvas();
  }, [idx, clearCanvas]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    lastPos.current = getPos(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !lastPos.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const pos = getPos(e);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPos.current = pos;
  };

  const handlePointerUp = () => {
    drawing.current = false;
    lastPos.current = null;
  };

  return (
    <div className="space-y-4 max-w-md mx-auto">
      {/* Mini kanji bar */}
      <div className="grid grid-cols-8 gap-1.5">
        {items.map((item, i) => (
          <button
            key={item.kanji}
            type="button"
            onClick={() => {
              setIdx(i);
              speak(cleanReadingForSpeech(item.kunyomi));
            }}
            className={`py-2 rounded-xl font-black text-xl border transition-all ${
              i === idx
                ? "bg-orange-500 border-white text-white shadow"
                : "bg-white/10 border-white/10 text-white/70 hover:bg-white/20"
            }`}
            style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
          >
            {item.kanji}
          </button>
        ))}
      </div>

      {/* Word header */}
      <div className="flex items-center justify-between bg-white/10 border border-white/15 rounded-2xl px-4 py-3">
        <div>
          <span className="text-white font-black text-lg">{current.mongolian}</span>
          <span className="text-orange-300 font-bold text-sm ml-2">({current.kunyomi})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-white/70 bg-white/10 px-2.5 py-1 rounded-lg">
            {current.strokes} かく
          </span>
          <button
            type="button"
            onClick={() => speak(cleanReadingForSpeech(current.kunyomi))}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white text-base"
          >
            🔊
          </button>
        </div>
      </div>

      {/* Tracing Canvas */}
      <div className="relative aspect-square w-full bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-white/80 touch-none select-none">
        {/* Practice crosshair grid */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 bottom-0 border-l-2 border-dashed border-sky-200" />
          <div className="absolute top-1/2 left-0 right-0 border-t-2 border-dashed border-sky-200" />
        </div>
        {/* Faint trace guide */}
        {showGuide && (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-gray-200 font-black leading-none"
            style={{
              fontFamily: "var(--font-noto-serif-jp), serif",
              fontSize: "min(68vw, 290px)",
            }}
          >
            {current.kanji}
          </div>
        )}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 w-full h-full cursor-crosshair"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {PEN_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setPenColor(c)}
              className={`w-7 h-7 rounded-full border-2 transition-transform ${
                penColor === c ? "border-white scale-125 shadow" : "border-white/30"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGuide((g) => !g)}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
          >
            {showGuide ? "👁 Хэв нуух" : "👁 Хэв харуулах"}
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="px-3.5 py-2 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 text-rose-200 font-bold text-xs"
          >
            🧹 Арилгах
          </button>
        </div>
      </div>
    </div>
  );
}

// ── MAIN LEVEL VIEW ───────────────────────────────────────────────────────────
export default function KanjiLevelView({
  levelData,
  totalLevels,
}: {
  levelData: KanjiLevel;
  totalLevels: number;
}) {
  const [tab, setTab] = useState<TabMode>("learn");
  const [completedBanner, setCompletedBanner] = useState(false);
  const { speak } = useSpeech();

  const nextLevel = useMemo(
    () => (levelData.level < totalLevels ? levelData.level + 1 : null),
    [levelData.level, totalLevels]
  );

  const markCompleted = useCallback(async () => {
    setCompletedBanner(true);
    try {
      const existing: number[] = JSON.parse(localStorage.getItem(KANJI_STORAGE_KEY) || "[]");
      if (!existing.includes(levelData.level)) {
        localStorage.setItem(KANJI_STORAGE_KEY, JSON.stringify([...existing, levelData.level]));
      }
    } catch {}
    try {
      await fetch("/api/kanji/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ levelNumber: levelData.level }),
      });
    } catch {}
  }, [levelData.level]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-16 space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/kanji"
            className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white text-xl transition-all"
          >
            ←
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-orange-300">
                Level {levelData.level} / {totalLevels}
              </span>
              {completedBanner && (
                <span className="text-[11px] font-black bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full">
                  ✓ Completed
                </span>
              )}
            </div>
            <h1 className="text-2xl font-black text-white leading-tight">
              {levelData.icon} {levelData.titleMongolian}
            </h1>
          </div>
        </div>

        {nextLevel && (
          <Link
            href={`/kanji/${nextLevel}`}
            className="px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white/80 font-bold text-xs transition-colors shrink-0"
          >
            Level {nextLevel} →
          </Link>
        )}
      </div>

      {/* 4-Mode Tab Switcher */}
      <div className="grid grid-cols-4 gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
        {(
          [
            { id: "learn", icon: "📖", label: "Сурах" },
            { id: "swipe", icon: "🃏", label: "Карт" },
            { id: "quiz", icon: "🎯", label: "Шалгалт" },
            { id: "write", icon: "✍️", label: "Бичих" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-2.5 px-2 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all ${
              tab === t.id
                ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md"
                : "text-white/60 hover:text-white hover:bg-white/10"
            }`}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Active Mode Content */}
      {tab === "learn" && <LearnTab items={levelData.items} speak={speak} />}
      {tab === "swipe" && (
        <SwipeExamTab
          items={levelData.items}
          levelNumber={levelData.level}
          nextLevel={nextLevel}
          speak={speak}
          onComplete={markCompleted}
        />
      )}
      {tab === "quiz" && (
        <QuizTab
          items={levelData.items}
          levelNumber={levelData.level}
          nextLevel={nextLevel}
          speak={speak}
          onComplete={markCompleted}
        />
      )}
      {tab === "write" && <WriteTab items={levelData.items} speak={speak} />}
    </div>
  );
}
