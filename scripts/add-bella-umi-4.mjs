import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import XLSX from "xlsx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, "..");

// Load MONGODB_URI from .env.local (fallback .env)
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    val = val.replace(/\\n$/, "").trim();
    out[m[1]] = val;
  }
  return out;
}

const env = { ...loadEnvFile(path.join(rootDir, ".env")), ...loadEnvFile(path.join(rootDir, ".env.local")) };
const MONGODB_URI = process.env.MONGODB_URI || env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI not found");
  process.exit(1);
}

const SPLIT_PUNCT_RE = /([「」『』（）()、。！？!?,・…]+)/;
function tokenizeLine(text) {
  const rawPieces = text.trim().split(/[\s　]+/).filter(Boolean);
  const tokens = [];
  for (const piece of rawPieces) {
    for (const part of piece.split(SPLIT_PUNCT_RE).filter(Boolean)) {
      const clean = part.trim();
      if (clean) tokens.push(clean);
    }
  }
  return tokens;
}

const RAW_TEXT = `そして ある 日、かあさんぐまは ふたりを つれて たびだった。
ゆきのはらを、こまかな ゆきが とぶ なかを まっすぐに あるく。
うみだと おもって いる ほうに むかって、ただただ まっすぐに あるく。
「おくれちゃ だめ。しっかり ついて くるの。」
かあさんぐまは、きょうだいを はげましながら あるきつづける。`;

const QUESTIONS = [
  {
    question: "ある 日、かあさんぐまは だれを つれて たびだちましたか？",
    questionTranslation: "Нэгэн өдөр ээж баавгай хэнийг дагуулан аянд гарсан бэ?",
    options: ["おとうさんぐま", "ふたり（きょうだい）", "さかな", "とり"],
    correctIndex: 1,
    explanation: "「ある 日、かあさんぐまは ふたりを つれて たびだった。」と かいて あります。",
  },
  {
    question: "かあさんぐまは どんな ところを あるきましたか？",
    questionTranslation: "Ээж баавгай ямар газраар алхсан бэ?",
    options: [
      "こまかな ゆきが とぶ ゆきのはら",
      "あたたかい はなばたけ",
      "みずうみの なか",
      "くらい もり",
    ],
    correctIndex: 0,
    explanation: "「ゆきのはらを、こまかな ゆきが とぶ なかを まっすぐに あるく。」と かいて あります。",
  },
  {
    question: "かあさんぐまは どっちの ほうに むかって あるきましたか？",
    questionTranslation: "Ээж баавгай аль зүг рүү чиглэн алхсан бэ?",
    options: ["やまの ほう", "もりの ほう", "うみだと おもって いる ほう", "あなの ほう"],
    correctIndex: 2,
    explanation: "「うみだと おもって いる ほうに むかって、ただただ まっすぐに あるく。」と かいて あります。",
  },
  {
    question: "かあさんぐまは きょうだいに なんと いって はげましましたか？",
    questionTranslation: "Ээж баавгай хоёр бамбаруушаа юу гэж зоригжуулсан бэ?",
    options: [
      "「ここで ねて いてね。」",
      "「うみは ちかいよ。」",
      "「はやく たべてね。」",
      "「おくれちゃ だめ。しっかり ついて くるの。」",
    ],
    correctIndex: 3,
    explanation: "「『おくれちゃ だめ。しっかり ついて くるの。』かあさんぐまは、きょうだいを はげましながら あるきつづける。」と かいて あります。",
  },
];

const WORDS = [
  {
    japanese_word: "そして",
    hiragana: "そして",
    romaji: "soshite",
    english_meaning: "and then; and",
    mongolian_meaning: "тэгээд, мөн",
    example_sentence: "そして ある 日、かあさんぐまは ふたりを つれて たびだった。",
    example_sentence_reading: "Soshite aru hi, kaasanguma wa futari o tsurete tabidatta.",
    jlpt_level: "N5",
    part_of_speech: "conjunction",
  },
  {
    japanese_word: "ある",
    hiragana: "ある",
    romaji: "aru",
    english_meaning: "a certain; one",
    mongolian_meaning: "нэгэн",
    example_sentence: "ある 日、かあさんぐまは ふたりを つれて たびだった。",
    example_sentence_reading: "Aru hi, kaasanguma wa futari o tsurete tabidatta.",
    jlpt_level: "N4",
    part_of_speech: "pre-noun adjectival",
  },
  {
    japanese_word: "日",
    hiragana: "ひ",
    romaji: "hi",
    english_meaning: "day",
    mongolian_meaning: "өдөр",
    example_sentence: "ある 日、かあさんぐまは たびだった。",
    example_sentence_reading: "Aru hi, kaasanguma wa tabidatta.",
    jlpt_level: "N5",
    part_of_speech: "noun",
  },
  {
    japanese_word: "つれて",
    hiragana: "つれて",
    romaji: "tsurete",
    english_meaning: "taking along (te-form of tsureru)",
    mongolian_meaning: "дагуулаад, авч яваад",
    example_sentence: "ふたりを つれて たびだった。",
    example_sentence_reading: "Futari o tsurete tabidatta.",
    jlpt_level: "N4",
    part_of_speech: "verb",
  },
  {
    japanese_word: "たびだった",
    hiragana: "たびだった",
    romaji: "tabidatta",
    english_meaning: "set off on a journey (past of tabidatsu)",
    mongolian_meaning: "аянд гарсан, замд гарсан",
    example_sentence: "ふたりを つれて たびだった。",
    example_sentence_reading: "Futari o tsurete tabidatta.",
    jlpt_level: "N3",
    part_of_speech: "verb",
  },
  {
    japanese_word: "ゆきのはらを",
    hiragana: "ゆきのはらを",
    romaji: "yuki no hara o",
    english_meaning: "across the snowy field",
    mongolian_meaning: "цасан талыг, цаст тал дундуур",
    example_sentence: "ゆきのはらを、こまかな ゆきが とぶ なかを まっすぐに あるく。",
    example_sentence_reading: "Yuki no hara o, komakana yuki ga tobu naka o massugu ni aruku.",
    jlpt_level: "N4",
    part_of_speech: "noun + particle",
  },
  {
    japanese_word: "こまかな",
    hiragana: "こまかな",
    romaji: "komakana",
    english_meaning: "fine, tiny, powdery",
    mongolian_meaning: "нарийн, жижиг ширхэгтэй",
    example_sentence: "こまかな ゆきが とぶ なかを あるく。",
    example_sentence_reading: "Komakana yuki ga tobu naka o aruku.",
    jlpt_level: "N3",
    part_of_speech: "na-adjective",
  },
  {
    japanese_word: "ゆきが",
    hiragana: "ゆきが",
    romaji: "yuki ga",
    english_meaning: "snow (subject)",
    mongolian_meaning: "цас",
    example_sentence: "こまかな ゆきが とぶ。",
    example_sentence_reading: "Komakana yuki ga tobu.",
    jlpt_level: "N5",
    part_of_speech: "noun + particle",
  },
  {
    japanese_word: "とぶ",
    hiragana: "とぶ",
    romaji: "tobu",
    english_meaning: "to fly; to blow about (snow/wind)",
    mongolian_meaning: "хийсэх, нисэх",
    example_sentence: "こまかな ゆきが とぶ なかを あるく。",
    example_sentence_reading: "Komakana yuki ga tobu naka o aruku.",
    jlpt_level: "N5",
    part_of_speech: "verb",
  },
  {
    japanese_word: "なかを",
    hiragana: "なかを",
    romaji: "naka o",
    english_meaning: "through; in the middle of",
    mongolian_meaning: "дундуур, дотор нь",
    example_sentence: "こまかな ゆきが とぶ なかを まっすぐに あるく。",
    example_sentence_reading: "Komakana yuki ga tobu naka o massugu ni aruku.",
    jlpt_level: "N5",
    part_of_speech: "noun + particle",
  },
  {
    japanese_word: "まっすぐに",
    hiragana: "まっすぐに",
    romaji: "massugu ni",
    english_meaning: "straight ahead",
    mongolian_meaning: "эгц шулуун, чигээрээ",
    example_sentence: "ただただ まっすぐに あるく。",
    example_sentence_reading: "Tadatada massugu ni aruku.",
    jlpt_level: "N5",
    part_of_speech: "adverb",
  },
  {
    japanese_word: "あるく",
    hiragana: "あるく",
    romaji: "aruku",
    english_meaning: "to walk",
    mongolian_meaning: "алхах",
    example_sentence: "まっすぐに あるく。",
    example_sentence_reading: "Massugu ni aruku.",
    jlpt_level: "N5",
    part_of_speech: "verb",
  },
  {
    japanese_word: "うみだと",
    hiragana: "うみだと",
    romaji: "umi da to",
    english_meaning: "that it is the sea",
    mongolian_meaning: "далай гэж",
    example_sentence: "うみだと おもって いる ほうに むかって、",
    example_sentence_reading: "Umi da to omotte iru hou ni mukatte,",
    jlpt_level: "N5",
    part_of_speech: "expression",
  },
  {
    japanese_word: "おもって",
    hiragana: "おもって",
    romaji: "omotte",
    english_meaning: "thinking (te-form of omou)",
    mongolian_meaning: "бодож, бодоод",
    example_sentence: "うみだと おもって いる ほうに むかって、",
    example_sentence_reading: "Umi da to omotte iru hou ni mukatte,",
    jlpt_level: "N4",
    part_of_speech: "verb",
  },
  {
    japanese_word: "いる",
    hiragana: "いる",
    romaji: "iru",
    english_meaning: "to be (continuous / living thing)",
    mongolian_meaning: "байгаа, байх",
    example_sentence: "うみだと おもって いる。",
    example_sentence_reading: "Umi da to omotte iru.",
    jlpt_level: "N5",
    part_of_speech: "verb",
  },
  {
    japanese_word: "ほうに",
    hiragana: "ほうに",
    romaji: "hou ni",
    english_meaning: "in the direction of, toward",
    mongolian_meaning: "зүг рүү, тийшээ",
    example_sentence: "うみだと おもって いる ほうに むかって、",
    example_sentence_reading: "Umi da to omotte iru hou ni mukatte,",
    jlpt_level: "N5",
    part_of_speech: "noun + particle",
  },
  {
    japanese_word: "むかって",
    hiragana: "むかって",
    romaji: "mukatte",
    english_meaning: "heading toward, facing (te-form of mukau)",
    mongolian_meaning: "чиглэн, зүглэн",
    example_sentence: "うみだと おもって いる ほうに むかって、",
    example_sentence_reading: "Umi da to omotte iru hou ni mukatte,",
    jlpt_level: "N3",
    part_of_speech: "verb",
  },
  {
    japanese_word: "ただただ",
    hiragana: "ただただ",
    romaji: "tadatada",
    english_meaning: "simply, only, earnestly without stopping",
    mongolian_meaning: "зүгээр л, тасралтгүй, гагцхүү",
    example_sentence: "ただただ まっすぐに あるく。",
    example_sentence_reading: "Tadatada massugu ni aruku.",
    jlpt_level: "N3",
    part_of_speech: "adverb",
  },
  {
    japanese_word: "おくれちゃ",
    hiragana: "おくれちゃ",
    romaji: "okurecha",
    english_meaning: "falling behind (casual contraction of okurete wa)",
    mongolian_meaning: "хоцорч (おくれちゃ だめ = хоцорч болохгүй)",
    example_sentence: "「おくれちゃ だめ。しっかり ついて くるの。」",
    example_sentence_reading: "Okurecha dame. Shikkari tsuite kuru no.",
    jlpt_level: "N4",
    part_of_speech: "verb",
  },
  {
    japanese_word: "だめ",
    hiragana: "だめ",
    romaji: "dame",
    english_meaning: "no good; must not",
    mongolian_meaning: "болохгүй",
    example_sentence: "「おくれちゃ だめ。」",
    example_sentence_reading: "Okurecha dame.",
    jlpt_level: "N4",
    part_of_speech: "na-adjective",
  },
  {
    japanese_word: "しっかり",
    hiragana: "しっかり",
    romaji: "shikkari",
    english_meaning: "firmly, steadily, properly",
    mongolian_meaning: "сайн, нямбай, чанга",
    example_sentence: "「しっかり ついて くるの。」",
    example_sentence_reading: "Shikkari tsuite kuru no.",
    jlpt_level: "N4",
    part_of_speech: "adverb",
  },
  {
    japanese_word: "ついて",
    hiragana: "ついて",
    romaji: "tsuite",
    english_meaning: "following (tsuite kuru: to follow along)",
    mongolian_meaning: "дагаж (ついて くる = дагаж явах)",
    example_sentence: "「しっかり ついて くるの。」",
    example_sentence_reading: "Shikkari tsuite kuru no.",
    jlpt_level: "N4",
    part_of_speech: "verb",
  },
  {
    japanese_word: "くるの",
    hiragana: "くるの",
    romaji: "kuru no",
    english_meaning: "come along! (gentle motherly instruction)",
    mongolian_meaning: "ирээрэй, яваарай",
    example_sentence: "「しっかり ついて くるの。」",
    example_sentence_reading: "Shikkari tsuite kuru no.",
    jlpt_level: "N4",
    part_of_speech: "expression",
  },
  {
    japanese_word: "きょうだいを",
    hiragana: "きょうだいを",
    romaji: "kyoudai o",
    english_meaning: "the siblings (object)",
    mongolian_meaning: "ах дүү хоёрыг",
    example_sentence: "かあさんぐまは、きょうだいを はげましながら あるきつづける。",
    example_sentence_reading: "Kaasanguma wa, kyoudai o hagemashinagara arukitsuzukeru.",
    jlpt_level: "N5",
    part_of_speech: "noun + particle",
  },
  {
    japanese_word: "はげましながら",
    hiragana: "はげましながら",
    romaji: "hagemashinagara",
    english_meaning: "while encouraging (from hagemasu)",
    mongolian_meaning: "зоригжуулсаар, урамшуулан",
    example_sentence: "きょうだいを はげましながら あるきつづける。",
    example_sentence_reading: "Kyoudai o hagemashinagara arukitsuzukeru.",
    jlpt_level: "N3",
    part_of_speech: "verb",
  },
  {
    japanese_word: "あるきつづける",
    hiragana: "あるきつづける",
    romaji: "arukitsuzukeru",
    english_meaning: "keeps walking, continues to walk",
    mongolian_meaning: "алхсаар байх, үргэлжлүүлэн алхах",
    example_sentence: "きょうだいを はげましながら あるきつづける。",
    example_sentence_reading: "Kyoudai o hagemashinagara arukitsuzukeru.",
    jlpt_level: "N3",
    part_of_speech: "verb",
  },
];

// 1. Export Excel file as well
const headers = [
  "japanese_word",
  "hiragana",
  "romaji",
  "english_meaning",
  "mongolian_meaning",
  "example_sentence",
  "example_sentence_reading",
  "example_image_url",
  "jlpt_level",
  "part_of_speech",
];
const rows = WORDS.map((w) => ({ ...w, example_image_url: "" }));
const ws = XLSX.utils.json_to_sheet(rows, { header: headers });
ws["!cols"] = headers.map((h) =>
  h === "example_image_url" || h.includes("sentence") || h.includes("meaning")
    ? { wch: 40 }
    : { wch: 20 }
);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "Dictionary");
const xlsxPath = path.join(__dirname, "bella-reading-umi-4-dictionary.xlsx");
XLSX.writeFile(wb, xlsxPath);
console.log(`Wrote ${xlsxPath} (${rows.length} words)`);

// 2. Insert BellaReading & DictionaryWords into MongoDB
await mongoose.connect(MONGODB_URI);

const BellaReading =
  mongoose.models.BellaReading ||
  mongoose.model(
    "BellaReading",
    new mongoose.Schema({}, { strict: false, timestamps: true }),
    "bellareadings"
  );

const DictionaryWord =
  mongoose.models.DictionaryWord ||
  mongoose.model(
    "DictionaryWord",
    new mongoose.Schema({}, { strict: false, timestamps: true }),
    "dictionarywords"
  );

const sentences = RAW_TEXT.split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
  .map((text) => ({
    text,
    words: tokenizeLine(text).map((surface) => ({ surface })),
  }));

const title = "うみへの ながい たび (4)";
const doc = await BellaReading.findOneAndUpdate(
  { title },
  {
    $set: {
      title,
      titleJapanese: "かあさんぐまの おはなし",
      level: "beginner",
      description:
        "ゆきのはらを ふたりを つれて あるきつづける かあさんぐまの おはなしを よんで、しつもんに こたえよう！",
      rawText: RAW_TEXT,
      sentences,
      questions: QUESTIONS,
      order: 2,
      isPublished: true,
    },
    $unset: { coverImageUrl: "" },
  },
  { upsert: true, new: true }
);
console.log(`Upserted BellaReading: ${doc.title} (${doc._id})`);

let inserted = 0;
let skipped = 0;
for (const w of WORDS) {
  const exists = await DictionaryWord.exists({ hiragana: w.hiragana });
  if (exists) {
    skipped++;
  } else {
    await DictionaryWord.create(w);
    inserted++;
  }
}
console.log(`Dictionary words: inserted=${inserted}, skipped=${skipped}`);

await mongoose.disconnect();
