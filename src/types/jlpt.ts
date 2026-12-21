export type JlptLevel = "N5" | "N4";

export type JlptCategory = "moji" | "goi" | "bunpou" | "dokkai" | "choukai";

export interface JlptQuestion {
  id: string;
  level: JlptLevel;
  category: JlptCategory;
  mondai?: number;
  subType?: string;
  /** HTML stem (may contain <u>...</u> for underlined target words) */
  stemHtml: string;
  /** Optional reading passage text (for dokkai questions) */
  passageText?: string;
  passageLabel?: string;
  /** Optional listening audio URL (relative to /public, e.g. /jlpt/audio/n5/n5.listen.001.mp3) */
  audioUrl?: string;
  /** Optional slow-speed listening audio URL */
  audioSlowUrl?: string;
  /** Optional full Japanese listening transcript */
  scriptJa?: string;
  /** Optional short Japanese title (e.g. listening topic) */
  titleJa?: string;
  choices: string[];
  correctIndex: number;
  explanation?: string;
}

export interface JlptPaper {
  id: string;
  level: JlptLevel;
  category: JlptCategory;
  paperNumber: number;
  name: string;
  nameMn: string;
  expectedDurationMin: number;
  questionIds: string[];
}

export interface JlptDataset {
  level: JlptLevel;
  generatedAt: string;
  sources: string[];
  counts: Record<JlptCategory, number> & { total: number };
  papers: JlptPaper[];
  questions: JlptQuestion[];
}

export const JLPT_CATEGORY_META: Record<
  JlptCategory,
  {
    ja: string;
    en: string;
    mn: string;
    icon: string;
    color: string;
    bg: string;
    descMn: string;
  }
> = {
  moji: {
    ja: "文字",
    en: "Kanji",
    mn: "Ханз・Бичиг",
    icon: "漢",
    color: "#ef4444",
    bg: "from-red-500 to-orange-500",
    descMn: "Ханзны уншлага ба бичлэг",
  },
  goi: {
    ja: "語彙",
    en: "Vocabulary",
    mn: "Үгийн сан",
    icon: "📖",
    color: "#f59e0b",
    bg: "from-amber-500 to-yellow-500",
    descMn: "Өгүүлбэрийн утга ба ойролцоо үг",
  },
  bunpou: {
    ja: "文法",
    en: "Grammar",
    mn: "Дүрэм",
    icon: "🧩",
    color: "#8b5cf6",
    bg: "from-violet-500 to-purple-600",
    descMn: "Өгүүлбэрийн дүрэм ба ★ дараалал",
  },
  dokkai: {
    ja: "読解",
    en: "Reading",
    mn: "Уншлага",
    icon: "📄",
    color: "#10b981",
    bg: "from-emerald-500 to-teal-600",
    descMn: "Богино, дунд эх ба мэдээлэл хайх",
  },
  choukai: {
    ja: "聴解",
    en: "Listening",
    mn: "Сонсгол",
    icon: "🎧",
    color: "#0ea5e9",
    bg: "from-sky-500 to-blue-600",
    descMn: "Аудио харилцан яриа ба хариулт",
  },
};
