"use client";

import { IWordToken, IDictionaryWord } from "@/types";
import { useReadingStore } from "@/store/readingStore";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/utils";

interface WordTokenProps {
  word: IWordToken;
  isHighlighted?: boolean;
  onBeforeClick?: () => void;
}

export default function WordToken({ word, isHighlighted = false, onBeforeClick }: WordTokenProps) {
  const { selectedSurface, setSelectedWord } = useReadingStore();
  const { speak } = useSpeech();
  const isSelected = selectedSurface === word.surface;

  const handleClick = () => {
    onBeforeClick?.();
    const dictEntry = word.dictionaryRef as unknown as IDictionaryWord | undefined;
    setSelectedWord(dictEntry ?? null, word.surface);
    if (dictEntry?.pronunciation_audio_url) {
      speak(word.surface, dictEntry.pronunciation_audio_url);
    } else {
      speak(word.surface);
    }
  };

  const hasFurigana = word.reading && word.reading !== word.surface;
  const isActive = isHighlighted || isSelected;

  return (
    <button
      onClick={handleClick}
      className={cn(
        "word-token inline-flex flex-col items-center justify-end",
        "mx-0.5 my-0 px-1 pt-3 pb-0.5 rounded-lg",
        "transition-all duration-200 book-font",
        "hover:bg-[#f5ecd4]/80 hover:scale-110 active:scale-95",
        isHighlighted
          ? "bg-pink-200 text-[#7c2d12] scale-110 shadow-lg shadow-pink-400/30 ring-2 ring-pink-400"
          : isSelected
          ? "bg-[#fde68a] text-[#92400e] scale-110 shadow-lg shadow-[#c8783c]/30 ring-2 ring-[#c8783c]/50"
          : "text-[#2d1f0e]"
      )}
    >
      {hasFurigana ? (
        <ruby className="text-lg md:text-2xl font-bold leading-none">
          {word.surface}
          <rt className="text-[10px] font-bold" style={{ color: isActive ? "#c05621" : "#e879a0" }}>
            {word.reading}
          </rt>
        </ruby>
      ) : (
        <span className="text-lg md:text-2xl font-bold leading-none">{word.surface}</span>
      )}
    </button>
  );
}
