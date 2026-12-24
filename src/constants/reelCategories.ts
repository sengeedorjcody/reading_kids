export interface ReelCategoryMeta {
  id: string;
  label: string;
  icon: string;
  color: string;
}

export const REEL_CATEGORIES: ReelCategoryMeta[] = [
  { id: "kanji",      label: "Kanji",      icon: "漢",  color: "from-rose-500 to-orange-500" },
  { id: "vocabulary", label: "Vocabulary", icon: "🗂️", color: "from-violet-500 to-indigo-500" },
  { id: "exam",       label: "Exam",       icon: "📝", color: "from-amber-500 to-orange-600" },
  { id: "grammar",    label: "Grammar",    icon: "📖", color: "from-sky-500 to-blue-600" },
  { id: "listening",  label: "Listening",  icon: "🎧", color: "from-emerald-500 to-teal-600" },
  { id: "other",      label: "Other",      icon: "🎞️", color: "from-slate-500 to-gray-600" },
];

export const REEL_CATEGORY_BY_ID = new Map(REEL_CATEGORIES.map((c) => [c.id, c]));

/**
 * Infers a Reel category from its title, caption, and channel name.
 */
export function inferReelCategory(opts: {
  title?: string;
  caption?: string;
  channel?: string;
}): string {
  const title = (opts.title ?? "").trim();
  const caption = (opts.caption ?? "").trim();
  const combined = `${title} ${caption}`.toLowerCase();

  // 1. Kanji indicators (highest priority if explicitly about kanji)
  if (
    /\bkanji\b|漢字|かんじ|radical|stroke order|how was this kanji|onyomi|kunyomi|readings and meanings/.test(
      combined
    ) ||
    /^[\u4e00-\u9faf]{1,3}$/.test(title)
  ) {
    return "kanji";
  }

  // 2. Exam / JLPT / Quiz indicators
  if (
    /\b(jlpt|exam|quiz|test|n5|n4|n3|n2|n1|mock|question|answer|reveal|score)\b|試験|テスト|クイズ/.test(
      combined
    )
  ) {
    return "exam";
  }

  // 3. Grammar indicators
  if (
    /\b(grammar|particle|conjugat|tense|te-form|masu|nai-form|keigo|sentence pattern)\b|文法|助詞/.test(
      combined
    )
  ) {
    return "grammar";
  }

  // 4. Listening / Speaking / Conversation indicators
  if (
    /\b(listen|listening|shadowing|pronounc|speak|speaking|conversation|dialogue|say it out loud)\b|会話|発音|リスニング/.test(
      combined
    )
  ) {
    return "listening";
  }

  // 5. Vocabulary indicators (words, meanings, kana word lists separated by ·)
  if (
    /\b(vocab|vocabulary|word|words|one word|phrase|phrases|meaning|uses!|synonym|antonym)\b|単語|語彙|ことば/.test(
      combined
    ) ||
    /[ぁ-んァ-ヶ]{2,}\s*[·・]\s*[ぁ-んァ-ヶ]{2,}/.test(caption)
  ) {
    return "vocabulary";
  }

  return "other";
}
