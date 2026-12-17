"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IBellaReading } from "@/types";
import DictionaryPanel from "@/components/reading/DictionaryPanel";
import WordToken from "@/components/reading/WordToken";
import { useReadingStore } from "@/store/readingStore";
import { useSpeech } from "@/hooks/useSpeech";
import { isPunctuationToken } from "@/lib/bellaTokenizer";

interface BellaReadingReaderProps {
  reading: IBellaReading;
}

type Mode = "read" | "quiz";
type TextSize = "sm" | "md" | "lg";

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];
const WORD_GAP_MS = 300;
const COMMA_GAP_MS = 420;
const SENTENCE_GAP_MS = 580;
const READ_RATE = 0.72;

function getJapaneseVoice(): SpeechSynthesisVoice | undefined {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return undefined;
  }
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === "ja-JP") ??
    voices.find((v) => v.lang.startsWith("ja"))
  );
}

export default function BellaReadingReader({ reading }: BellaReadingReaderProps) {
  const { selectedSurface, clearSelection } = useReadingStore();
  const { speak, stop } = useSpeech();

  const [mode, setMode] = useState<Mode>("read");
  const [textSize, setTextSize] = useState<TextSize>("md");
  const [showRomaji, setShowRomaji] = useState(true);
  const [showMongolian, setShowMongolian] = useState(true);
  const [readingScope, setReadingScope] = useState<"all" | number | null>(null);
  const [activeWord, setActiveWord] = useState<{ sIdx: number; wIdx: number } | null>(null);

  const runIdRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wordRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  // Quiz state
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showSummary, setShowSummary] = useState(false);

  const questions = reading.questions ?? [];
  const hasQuestions = questions.length > 0;

  const stopReadingAloud = useCallback(() => {
    runIdRef.current += 1;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    stop();
    setReadingScope(null);
    setActiveWord(null);
  }, [stop]);

  useEffect(() => {
    clearSelection();
    return () => {
      clearSelection();
      stopReadingAloud();
    };
  }, [clearSelection, stopReadingAloud]);

  // Smoothly keep highlighted word in view while reading aloud
  useEffect(() => {
    if (!activeWord) return;
    const el = wordRefs.current[`${activeWord.sIdx}-${activeWord.wIdx}`];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeWord]);

  const speakWordQueue = useCallback(
    (
      queue: Array<{ sIdx: number; wIdx: number; text: string; pauseAfterMs: number }>,
      scope: "all" | number
    ) => {
      stopReadingAloud();
      if (queue.length === 0) return;
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

      const myRunId = runIdRef.current;
      setReadingScope(scope);

      const ss = window.speechSynthesis;
      if (ss.paused) ss.resume();

      const step = (idx: number) => {
        if (runIdRef.current !== myRunId) return;
        if (idx >= queue.length) {
          setReadingScope(null);
          setActiveWord(null);
          return;
        }

        const item = queue[idx];
        setActiveWord({ sIdx: item.sIdx, wIdx: item.wIdx });

        const utterance = new SpeechSynthesisUtterance(item.text);
        utterance.lang = "ja-JP";
        utterance.rate = READ_RATE;
        utterance.pitch = 1.05;
        const voice = getJapaneseVoice();
        if (voice) utterance.voice = voice;

        let settled = false;
        const advance = () => {
          if (settled || runIdRef.current !== myRunId) return;
          settled = true;
          timerRef.current = setTimeout(() => step(idx + 1), item.pauseAfterMs);
        };

        utterance.onend = advance;
        utterance.onerror = advance;

        ss.cancel();
        ss.speak(utterance);
      };

      step(0);
    },
    [stopReadingAloud]
  );

  const buildQueueForSentences = useCallback(
    (sentenceIndices: number[]) => {
      const queue: Array<{ sIdx: number; wIdx: number; text: string; pauseAfterMs: number }> = [];
      for (const sIdx of sentenceIndices) {
        const sentence = reading.sentences[sIdx];
        if (!sentence) continue;
        const words = sentence.words ?? [];
        if (words.length === 0) {
          queue.push({ sIdx, wIdx: -1, text: sentence.text, pauseAfterMs: SENTENCE_GAP_MS });
          continue;
        }
        words.forEach((word, wIdx) => {
          if (isPunctuationToken(word.surface)) return;
          const nextTok = words[wIdx + 1]?.surface ?? "";
          let pauseAfterMs = WORD_GAP_MS;
          if (/[。！？!?]/.test(nextTok) || wIdx === words.length - 1) {
            pauseAfterMs = SENTENCE_GAP_MS;
          } else if (/[、,]/.test(nextTok)) {
            pauseAfterMs = COMMA_GAP_MS;
          }
          queue.push({
            sIdx,
            wIdx,
            text: word.reading || word.surface,
            pauseAfterMs,
          });
        });
      }
      return queue;
    },
    [reading.sentences]
  );

  const handleReadAll = () => {
    if (readingScope === "all") {
      stopReadingAloud();
      return;
    }
    const allIndices = reading.sentences.map((_, i) => i);
    speakWordQueue(buildQueueForSentences(allIndices), "all");
  };

  const handleReadLine = (sIdx: number) => {
    if (readingScope === sIdx) {
      stopReadingAloud();
      return;
    }
    speakWordQueue(buildQueueForSentences([sIdx]), sIdx);
  };

  const handleStartQuiz = () => {
    stopReadingAloud();
    clearSelection();
    setMode("quiz");
  };

  const handleRetryQuiz = () => {
    setQIndex(0);
    setAnswers({});
    setShowSummary(false);
  };

  const handleSelectOption = (optIdx: number) => {
    if (answers[qIndex] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIndex]: optIdx }));
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
    } else {
      setShowSummary(true);
    }
  };

  const score = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const sizeClass =
    textSize === "sm"
      ? "scale-95 origin-top-left"
      : textSize === "lg"
      ? "scale-110 origin-top-left"
      : "";

  return (
    <div className="h-screen flex flex-col bg-[#2d1f0e] overflow-hidden">
      {/* Top header bar */}
      <header className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#1e140a] border-b border-[#5a3e28] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/bella-reading"
            className="text-[#c8a96e] hover:text-[#fdf6e8] font-bold text-sm shrink-0 transition-colors"
          >
            ← Bella Reading
          </Link>
          <span className="text-[#5a3e28] hidden sm:inline">|</span>
          <h1 className="text-[#fdf6e8] font-black text-sm sm:text-base truncate">
            🌸 {reading.title}
          </h1>
          {reading.titleJapanese && (
            <span className="text-[#c8a96e]/70 text-xs hidden md:inline truncate">
              {reading.titleJapanese}
            </span>
          )}
        </div>

        {/* Mode switch tabs */}
        {hasQuestions && (
          <div className="flex items-center gap-1 bg-[#2d1f0e] p-1 rounded-xl border border-[#5a3e28] shrink-0">
            <button
              type="button"
              onClick={() => setMode("read")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                mode === "read"
                  ? "bg-[#c8783c] text-white shadow"
                  : "text-[#c8a96e]/70 hover:text-[#fdf6e8]"
              }`}
            >
              📖 よむ
            </button>
            <button
              type="button"
              onClick={handleStartQuiz}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                mode === "quiz"
                  ? "bg-pink-500 text-white shadow"
                  : "text-[#c8a96e]/70 hover:text-[#fdf6e8]"
              }`}
            >
              ❓ しつもん ({questions.length})
            </button>
          </div>
        )}
      </header>

      {/* Main workspace */}
      {mode === "read" ? (
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Dictionary Panel (Desktop) */}
          <aside className="w-80 flex-shrink-0 hidden md:flex flex-col bg-[#1e140a] border-r border-[#5a3e28]">
            <div className="px-5 py-3.5 border-b border-[#5a3e28]">
              <h2 className="text-sm font-bold text-[#c8a96e] uppercase tracking-wider">
                📖 じしょ · Dictionary
              </h2>
            </div>
            <div className="flex-1 overflow-hidden">
              <DictionaryPanel />
            </div>
          </aside>

          {/* Right: Paper reading area */}
          <main className="flex-1 overflow-hidden flex flex-col items-center justify-center p-3 md:p-6">
            <div className="w-full max-w-3xl h-full flex flex-col book-page rounded-2xl overflow-hidden">
              {/* Paper toolbar */}
              <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-[#d4b87a]/40 shrink-0">
                <span className="text-xs font-bold text-[#a07840]">
                  👆 ことばをタップすると いみが でるよ
                </span>
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
                  {/* Romaji toggle */}
                  <button
                    type="button"
                    onClick={() => setShowRomaji((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 border ${
                      showRomaji
                        ? "bg-[#c8783c] text-white border-[#c8783c]"
                        : "bg-[#f5ecd4] hover:bg-[#ead5a8] text-[#6b4423] border-[#d4b87a]/60"
                    }`}
                  >
                    Aa Romaji
                  </button>

                  {/* Mongolian toggle */}
                  <button
                    type="button"
                    onClick={() => setShowMongolian((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 border ${
                      showMongolian
                        ? "bg-[#c8783c] text-white border-[#c8783c]"
                        : "bg-[#f5ecd4] hover:bg-[#ead5a8] text-[#6b4423] border-[#d4b87a]/60"
                    }`}
                  >
                    🇲🇳 MN
                  </button>

                  {/* Text size */}
                  <div className="hidden sm:flex items-center bg-[#f5ecd4] rounded-xl p-0.5 border border-[#d4b87a]/50">
                    {(["sm", "md", "lg"] as TextSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setTextSize(sz)}
                        className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors ${
                          textSize === sz
                            ? "bg-[#c8783c] text-white"
                            : "text-[#6b4423] hover:bg-[#ead5a8]"
                        }`}
                      >
                        {sz === "sm" ? "小" : sz === "md" ? "中" : "大"}
                      </button>
                    ))}
                  </div>

                  {/* Read all aloud */}
                  <button
                    type="button"
                    onClick={handleReadAll}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 border ${
                      readingScope === "all"
                        ? "bg-rose-500 text-white border-rose-600"
                        : "bg-[#f5ecd4] hover:bg-[#ead5a8] text-[#6b4423] border-[#d4b87a]/60"
                    }`}
                  >
                    {readingScope === "all" ? "⏹ とめる" : "🔊 ぜんぶ よむ"}
                  </button>
                </div>
              </div>

              {/* Scrollable passage body */}
              <div className="flex-1 overflow-y-auto reading-scroll px-5 sm:px-10 py-6">
                {reading.coverImageUrl && (
                  <div className="mb-6 flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={reading.coverImageUrl}
                      alt={reading.title}
                      className="max-h-56 rounded-2xl shadow-md border border-[#d4b87a]/40 object-contain"
                    />
                  </div>
                )}

                <div className={`space-y-2.5 ${sizeClass}`}>
                  {reading.sentences.map((sentence, sIdx) => {
                    const isLineReading = readingScope === sIdx || (readingScope === "all" && activeWord?.sIdx === sIdx);
                    return (
                    <div
                      key={sentence._id || sIdx}
                      className={`group flex items-start gap-2 rounded-xl px-2 py-1 transition-colors ${
                        isLineReading ? "bg-pink-50/70" : "hover:bg-[#f5ecd4]/50"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleReadLine(sIdx)}
                        title={readingScope === sIdx ? "Stop" : "Listen to this line"}
                        className={`mt-2 shrink-0 w-7 h-7 rounded-full text-xs flex items-center justify-center transition-colors ${
                          readingScope === sIdx
                            ? "bg-rose-500 text-white opacity-100"
                            : "bg-[#f5ecd4] hover:bg-[#c8783c] hover:text-white text-[#a07840] opacity-70 group-hover:opacity-100"
                        }`}
                      >
                        {readingScope === sIdx ? "⏹" : "🔊"}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-end leading-relaxed">
                          {sentence.words && sentence.words.length > 0 ? (
                            sentence.words.map((word, wIdx) =>
                              isPunctuationToken(word.surface) ? (
                                <span
                                  key={`${word.surface}-${wIdx}`}
                                  className="text-lg md:text-2xl font-bold text-[#2d1f0e] book-font pb-0.5 select-none"
                                >
                                  {word.surface}
                                </span>
                              ) : (
                                <span
                                  key={`${word.surface}-${wIdx}`}
                                  ref={(el) => {
                                    wordRefs.current[`${sIdx}-${wIdx}`] = el;
                                  }}
                                  className="inline-flex"
                                >
                                  <WordToken
                                    word={word}
                                    isHighlighted={
                                      activeWord?.sIdx === sIdx &&
                                      activeWord?.wIdx === wIdx
                                    }
                                    onBeforeClick={stopReadingAloud}
                                  />
                                </span>
                              )
                            )
                          ) : (
                            <p className="text-lg md:text-2xl font-bold text-[#2d1f0e] book-font">
                              {sentence.text}
                            </p>
                          )}
                        </div>
                        {showRomaji && sentence.romaji && (
                          <p className="text-xs sm:text-sm text-[#a07840] italic mt-1 pl-1 leading-snug">
                            {sentence.romaji}
                          </p>
                        )}
                        {showMongolian && sentence.mongolian && (
                          <p className="text-xs sm:text-sm text-[#6b4423] font-medium font-mn mt-0.5 pl-1 leading-snug">
                            🇲🇳 {sentence.mongolian}
                          </p>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Finish Reading CTA */}
              <div className="px-5 py-4 border-t border-[#d4b87a]/40 bg-[#f5ecd4]/60 flex items-center justify-between gap-3 shrink-0">
                <span className="text-xs text-[#6b4423]/70 font-medium hidden sm:inline">
                  {hasQuestions
                    ? `よみおわったら ${questions.length}もん の しつもんに こたえよう！`
                    : "さいごまで よめたね！"}
                </span>

                {hasQuestions ? (
                  <button
                    type="button"
                    onClick={handleStartQuiz}
                    className="w-full sm:w-auto ml-auto bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-black py-3 px-7 rounded-2xl text-base shadow-lg shadow-pink-500/25 transition-all hover:-translate-y-0.5 active:scale-95"
                  >
                    ✅ よみおわった！ しつもんへ ({questions.length}) →
                  </button>
                ) : (
                  <Link
                    href="/bella-reading"
                    className="w-full sm:w-auto ml-auto text-center bg-[#c8783c] hover:bg-[#b5652b] text-white font-black py-3 px-7 rounded-2xl text-base shadow-md transition-all active:scale-95"
                  >
                    🎉 よみおわった！ もどる
                  </Link>
                )}
              </div>
            </div>
          </main>

          {/* Mobile Dictionary Drawer */}
          {selectedSurface && (
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1e140a] border-t-2 border-[#c8a96e] rounded-t-3xl shadow-2xl z-30 max-h-72 overflow-y-auto">
              <div className="flex items-center justify-between px-4 pt-3 pb-1">
                <div className="w-12 h-1 bg-[#5a3e28] rounded-full" />
                <button
                  type="button"
                  onClick={clearSelection}
                  className="text-[#c8a96e]/60 hover:text-[#c8a96e] text-lg font-bold leading-none"
                >
                  ✕
                </button>
              </div>
              <DictionaryPanel />
            </div>
          )}
        </div>
      ) : (
        /* ── Quiz Mode ── */
        <div className="flex-1 overflow-y-auto p-4 md:p-8 flex items-start justify-center">
          <div className="w-full max-w-2xl my-auto">
            {showSummary ? (
              /* Summary screen */
              <div className="bg-[#fdf6e8] rounded-3xl shadow-2xl p-6 sm:p-8 border-2 border-[#d4b87a]/50 space-y-6 animate-fade-in text-[#2d1f0e]">
                <div className="text-center space-y-2">
                  <div className="text-6xl">
                    {score === questions.length
                      ? "🏆"
                      : score >= Math.ceil(questions.length / 2)
                      ? "🌟"
                      : "💪"}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#2d1f0e]">
                    {score === questions.length
                      ? "ぜんもん せいかい！ すごい！"
                      : "よく がんばったね！"}
                  </h2>
                  <p className="text-4xl font-black text-pink-500">
                    {score} / {questions.length}
                  </p>
                </div>

                {/* Review all questions */}
                <div className="space-y-3">
                  {questions.map((q, idx) => {
                    const userChoice = answers[idx];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <div
                        key={q._id || idx}
                        className={`rounded-2xl p-4 border-2 ${
                          isCorrect
                            ? "bg-emerald-50 border-emerald-200"
                            : "bg-rose-50 border-rose-200"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-lg shrink-0">
                            {isCorrect ? "⭕" : "❌"}
                          </span>
                          <div className="space-y-1 flex-1">
                            <p className="font-bold text-sm sm:text-base text-gray-800">
                              Q{idx + 1}. {q.question}
                            </p>
                            {q.questionTranslation && (
                              <p className="text-xs text-gray-500 font-mn">
                                {q.questionTranslation}
                              </p>
                            )}
                            <p className="text-sm text-emerald-700 font-bold">
                              せいかい: {q.options[q.correctIndex]}
                            </p>
                            {!isCorrect && userChoice !== undefined && (
                              <p className="text-xs text-rose-600">
                                あなたの こたえ: {q.options[userChoice]}
                              </p>
                            )}
                            {q.explanation && (
                              <p className="text-xs text-gray-600 mt-1">
                                💡 {q.explanation}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 justify-center pt-2">
                  <button
                    type="button"
                    onClick={handleRetryQuiz}
                    className="bg-pink-500 hover:bg-pink-600 text-white font-black py-3 px-6 rounded-2xl shadow-md transition-all active:scale-95"
                  >
                    🔄 もういちど
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("read")}
                    className="bg-[#f5ecd4] hover:bg-[#ead5a8] text-[#6b4423] font-bold py-3 px-6 rounded-2xl border border-[#d4b87a] transition-all active:scale-95"
                  >
                    📖 ぶんしょうを みる
                  </button>
                  <Link
                    href="/bella-reading"
                    className="bg-gray-800 hover:bg-gray-900 text-white font-bold py-3 px-6 rounded-2xl transition-all active:scale-95"
                  >
                    ← いちらんへ
                  </Link>
                </div>
              </div>
            ) : (
              /* Active question card */
              (() => {
                const currentQ = questions[qIndex];
                const selected = answers[qIndex];
                const isAnswered = selected !== undefined;
                const isCorrect = selected === currentQ.correctIndex;

                return (
                  <div className="bg-[#fdf6e8] rounded-3xl shadow-2xl p-6 sm:p-8 border-2 border-[#d4b87a]/50 space-y-6 animate-fade-in text-[#2d1f0e]">
                    {/* Progress */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-[#a07840]">
                        <span>
                          しつもん {qIndex + 1} / {questions.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setMode("read")}
                          className="text-pink-600 hover:underline"
                        >
                          📖 ぶんしょうを かくにん
                        </button>
                      </div>
                      <div className="h-2.5 bg-[#ead5a8]/60 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full transition-all duration-300"
                          style={{
                            width: `${((qIndex + 1) / questions.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Question text */}
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => speak(currentQ.question)}
                        className="mt-1 shrink-0 w-10 h-10 rounded-full bg-pink-100 hover:bg-pink-200 text-pink-600 flex items-center justify-center text-lg transition-colors active:scale-95"
                        title="Listen to question"
                      >
                        🔊
                      </button>
                      <div>
                        <h2 className="text-xl sm:text-2xl font-black text-[#2d1f0e] book-font leading-snug">
                          {currentQ.question}
                        </h2>
                        {currentQ.questionTranslation && (
                          <p className="text-sm text-[#6b4423]/75 mt-1.5 font-mn">
                            {currentQ.questionTranslation}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Options */}
                    <div className="space-y-3">
                      {currentQ.options.map((opt, optIdx) => {
                        let btnStyle =
                          "bg-white hover:bg-pink-50 border-[#d4b87a]/60 hover:border-pink-400 text-[#2d1f0e]";

                        if (isAnswered) {
                          if (optIdx === currentQ.correctIndex) {
                            btnStyle =
                              "bg-emerald-100 border-emerald-500 text-emerald-900 ring-2 ring-emerald-300";
                          } else if (optIdx === selected) {
                            btnStyle =
                              "bg-rose-100 border-rose-500 text-rose-900";
                          } else {
                            btnStyle =
                              "bg-white/60 border-gray-200 text-gray-400 opacity-70";
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={isAnswered}
                            onClick={() => handleSelectOption(optIdx)}
                            className={`w-full text-left flex items-center gap-3 p-4 rounded-2xl border-2 font-bold text-base sm:text-lg transition-all active:scale-[0.99] ${btnStyle}`}
                          >
                            <span className="w-8 h-8 rounded-xl bg-[#f5ecd4] text-[#6b4423] font-black text-sm flex items-center justify-center shrink-0">
                              {OPTION_LABELS[optIdx] ?? optIdx + 1}
                            </span>
                            <span className="flex-1 book-font">{opt}</span>
                            {isAnswered && optIdx === currentQ.correctIndex && (
                              <span className="text-xl">⭕</span>
                            )}
                            {isAnswered &&
                              optIdx === selected &&
                              optIdx !== currentQ.correctIndex && (
                                <span className="text-xl">❌</span>
                              )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Feedback & Next */}
                    {isAnswered && (
                      <div className="space-y-4 animate-fade-in">
                        <div
                          className={`rounded-2xl p-4 border-2 ${
                            isCorrect
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : "bg-rose-50 border-rose-200 text-rose-800"
                          }`}
                        >
                          <p className="font-black text-base">
                            {isCorrect
                              ? "🎉 せいかい！ すごいね！"
                              : `💡 ざんねん！ せいかいは「${currentQ.options[currentQ.correctIndex]}」だよ`}
                          </p>
                          {currentQ.explanation && (
                            <p className="text-sm mt-1 opacity-90">
                              {currentQ.explanation}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-black py-3.5 rounded-2xl text-lg shadow-lg transition-all active:scale-95"
                        >
                          {qIndex + 1 < questions.length
                            ? "つぎの しつもん ▶"
                            : "🏆 けっかを みる"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}
    </div>
  );
}
