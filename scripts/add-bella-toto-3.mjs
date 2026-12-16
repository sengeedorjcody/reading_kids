import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import XLSX from "xlsx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, "..");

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

const RAW_TEXT = `しばらく およいでいると、「キャー、たすけて。」という こえが きこえてきました。
こえの する ほうへ いってみると、タコが 目を ぎゅっと とじて、うずくまっていました。
タコは、じぶんの はいた すみを、じぶんの 目に かけてしまったのです。
なにも 見えなくて、こまっていました。
トトは、カメの おじいさんから もらった ハンカチを おもい出しました。
そして、タコの 目の まわりを そっと ふいてあげました。
タコは、おれいに、きらきら ひかる きれいな しんじゅを くれました。`;

const QUESTIONS = [
  {
    question: "こえの する ほうへ いってみると、だれが こまっていましたか？",
    questionTranslation: "Дуу гарсан зүг рүү очиход хэн сандраад сууж байсан бэ?",
    options: ["タコ", "カメの おじいさん", "しろくま", "あざらし"],
    correctIndex: 0,
    explanation: "「タコが 目を ぎゅっと とじて、うずくまっていました。」と かいて あります。",
  },
  {
    question: "タコは どうして なにも 見えなく なりましたか？",
    questionTranslation: "Наймаалж яагаад юу ч харахаа больсон бэ?",
    options: [
      "うみが くらかったから",
      "じぶんの はいた すみを 目に かけてしまったから",
      "ねむかったから",
      "すなが 目に はいったから",
    ],
    correctIndex: 1,
    explanation: "「タコは、じぶんの はいた すみを、じぶんの 目に かけてしまったのです。」と かいて あります。",
  },
  {
    question: "トトは なにを つかって タコの 目の まわりを ふいてあげましたか？",
    questionTranslation: "Тото юугаар наймаалжны нүдний эргэн тойрныг арчиж өгсөн бэ?",
    options: [
      "タオル",
      "はっぱ",
      "カメの おじいさんから もらった ハンカチ",
      "ティッシュ",
    ],
    correctIndex: 2,
    explanation: "「トトは、カメの おじいさんから もらった ハンカチを おもい出しました。」と かいて あります。",
  },
  {
    question: "タコは おれいに トトへ なにを くれましたか？",
    questionTranslation: "Наймаалж талархлаа илэрхийлж Тотод юу өгсөн бэ?",
    options: [
      "おいしい さかな",
      "おおきな かいがら",
      "あたらしい ハンカチ",
      "きらきら ひかる きれいな しんじゅ",
    ],
    correctIndex: 3,
    explanation: "「タコは、おれいに、きらきら ひかる きれいな しんじゅを くれました。」と かいて あります。",
  },
];

const WORDS = [
  { japanese_word: "しばらく", hiragana: "しばらく", romaji: "shibaraku", english_meaning: "for a while, for a moment", mongolian_meaning: "хэсэг хугацаанд, жаахан байж байтал", example_sentence: "しばらく およいでいると、こえが きこえてきました。", example_sentence_reading: "Shibaraku oyoide iru to, koe ga kikoete kimashita.", jlpt_level: "N4", part_of_speech: "adverb" },
  { japanese_word: "およいでいると", hiragana: "およいでいると", romaji: "oyoide iru to", english_meaning: "while swimming", mongolian_meaning: "сэлж явтал, сэлж байтал", example_sentence: "しばらく およいでいると、こえが きこえてきました。", example_sentence_reading: "Shibaraku oyoide iru to, koe ga kikoete kimashita.", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "キャー", hiragana: "きゃー", romaji: "kyaa", english_meaning: "eek! shriek! (scream of fright)", mongolian_meaning: "яанаа!, аа! (айж хашхирах дуу)", example_sentence: "「キャー、たすけて。」", example_sentence_reading: "Kyaa, tasukete.", jlpt_level: "N4", part_of_speech: "interjection" },
  { japanese_word: "たすけて", hiragana: "たすけて", romaji: "tasukete", english_meaning: "help! save me!", mongolian_meaning: "туслаарай!, авраарай!", example_sentence: "「キャー、たすけて。」", example_sentence_reading: "Kyaa, tasukete.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "という", hiragana: "という", romaji: "to iu", english_meaning: "saying ..., called ...", mongolian_meaning: "гэсэн, гэх", example_sentence: "「たすけて。」という こえが きこえてきました。", example_sentence_reading: "Tasukete to iu koe ga kikoete kimashita.", jlpt_level: "N4", part_of_speech: "expression" },
  { japanese_word: "こえが", hiragana: "こえが", romaji: "koe ga", english_meaning: "a voice (subject)", mongolian_meaning: "дуу хоолой", example_sentence: "こえが きこえてきました。", example_sentence_reading: "Koe ga kikoete kimashita.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "きこえてきました", hiragana: "きこえてきました", romaji: "kikoete kimashita", english_meaning: "could be heard, came to one's ears", mongolian_meaning: "сонсогдож ирлээ, дуулдлаа", example_sentence: "こえが きこえてきました。", example_sentence_reading: "Koe ga kikoete kimashita.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "こえの", hiragana: "こえの", romaji: "koe no", english_meaning: "of the voice", mongolian_meaning: "дуу хоолойны", example_sentence: "こえの する ほうへ いってみると、", example_sentence_reading: "Koe no suru hou e itte miru to,", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "する", hiragana: "する", romaji: "suru", english_meaning: "to make (a sound/voice), to do", mongolian_meaning: "гарах (дуу гарах), хийх", example_sentence: "こえの する ほうへ いってみると、", example_sentence_reading: "Koe no suru hou e itte miru to,", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "ほうへ", hiragana: "ほうへ", romaji: "hou e", english_meaning: "toward the direction of", mongolian_meaning: "зүг рүү, тийшээ", example_sentence: "こえの する ほうへ いってみると、", example_sentence_reading: "Koe no suru hou e itte miru to,", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "いってみると", hiragana: "いってみると", romaji: "itte miru to", english_meaning: "when (he) went to look", mongolian_meaning: "очоод хартал, явж үзтэл", example_sentence: "こえの する ほうへ いってみると、", example_sentence_reading: "Koe no suru hou e itte miru to,", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "タコが", hiragana: "たこが", romaji: "tako ga", english_meaning: "an octopus (subject)", mongolian_meaning: "наймаалж", example_sentence: "タコが 目を ぎゅっと とじて、うずくまっていました。", example_sentence_reading: "Tako ga me o gyutto tojite, uzukumatte imashita.", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "ぎゅっと", hiragana: "ぎゅっと", romaji: "gyutto", english_meaning: "tightly, firmly", mongolian_meaning: "тас, чанга", example_sentence: "タコが 目を ぎゅっと とじて、", example_sentence_reading: "Tako ga me o gyutto tojite,", jlpt_level: "N3", part_of_speech: "adverb" },
  { japanese_word: "とじて", hiragana: "とじて", romaji: "tojite", english_meaning: "closing, shutting (te-form of tojiru)", mongolian_meaning: "аниад, хаагаад", example_sentence: "目を ぎゅっと とじて、", example_sentence_reading: "Me o gyutto tojite,", jlpt_level: "N3", part_of_speech: "verb" },
  { japanese_word: "うずくまっていました", hiragana: "うずくまっていました", romaji: "uzukumatte imashita", english_meaning: "was crouching down, huddled up", mongolian_meaning: "бөөгнөрч сууж байлаа, атирч сууж байлаа", example_sentence: "タコが 目を ぎゅっと とじて、うずくまっていました。", example_sentence_reading: "Tako ga me o gyutto tojite, uzukumatte imashita.", jlpt_level: "N3", part_of_speech: "verb" },
  { japanese_word: "タコは", hiragana: "たこは", romaji: "tako wa", english_meaning: "the octopus (topic)", mongolian_meaning: "наймаалж нь", example_sentence: "タコは、じぶんの はいた すみを 目に かけてしまったのです。", example_sentence_reading: "Tako wa, jibun no haita sumi o me ni kakete shimatta no desu.", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "じぶんの", hiragana: "じぶんの", romaji: "jibun no", english_meaning: "one's own", mongolian_meaning: "өөрийнхөө", example_sentence: "じぶんの はいた すみを、じぶんの 目に かけてしまったのです。", example_sentence_reading: "Jibun no haita sumi o, jibun no me ni kakete shimatta no desu.", jlpt_level: "N4", part_of_speech: "pronoun + particle" },
  { japanese_word: "はいた", hiragana: "はいた", romaji: "haita", english_meaning: "squirted out, spat out (past of haku)", mongolian_meaning: "цацсан, гаргасан", example_sentence: "じぶんの はいた すみを、", example_sentence_reading: "Jibun no haita sumi o,", jlpt_level: "N3", part_of_speech: "verb" },
  { japanese_word: "すみを", hiragana: "すみを", romaji: "sumi o", english_meaning: "ink (octopus ink, object)", mongolian_meaning: "бэхийг (наймаалжны хар бэхийг)", example_sentence: "じぶんの はいた すみを、目に かけてしまったのです。", example_sentence_reading: "Jibun no haita sumi o, me ni kakete shimatta no desu.", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "目に", hiragana: "めに", romaji: "me ni", english_meaning: "on/into the eyes", mongolian_meaning: "нүд рүүгээ, нүдэндээ", example_sentence: "じぶんの 目に かけてしまったのです。", example_sentence_reading: "Jibun no me ni kakete shimatta no desu.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "かけてしまったのです", hiragana: "かけてしまったのです", romaji: "kakete shimatta no desu", english_meaning: "accidentally splashed/got (it) onto", mongolian_meaning: "цацчихсан байсан юм байна", example_sentence: "じぶんの 目に かけてしまったのです。", example_sentence_reading: "Jibun no me ni kakete shimatta no desu.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "なにも", hiragana: "なにも", romaji: "nanimo", english_meaning: "nothing (with negative verb)", mongolian_meaning: "юу ч", example_sentence: "なにも 見えなくて、こまっていました。", example_sentence_reading: "Nanimo mienakute, komatte imashita.", jlpt_level: "N5", part_of_speech: "pronoun" },
  { japanese_word: "見えなくて", hiragana: "みえなくて", romaji: "mienakute", english_meaning: "unable to see", mongolian_meaning: "харж чадахгүй болоод", example_sentence: "なにも 見えなくて、こまっていました。", example_sentence_reading: "Nanimo mienakute, komatte imashita.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "こまっていました", hiragana: "こまっていました", romaji: "komatte imashita", english_meaning: "was in trouble, was distressed", mongolian_meaning: "сандарч тэвдэж байлаа, хэцүүдэж байлаа", example_sentence: "なにも 見えなくて、こまっていました。", example_sentence_reading: "Nanimo mienakute, komatte imashita.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "トトは", hiragana: "ととは", romaji: "Toto wa", english_meaning: "Toto (the little fish, topic)", mongolian_meaning: "Тото (жижиг загас) нь", example_sentence: "トトは、ハンカチを おもい出しました。", example_sentence_reading: "Toto wa, hankachi o omoidashimashita.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "カメの", hiragana: "かめの", romaji: "kame no", english_meaning: "turtle's", mongolian_meaning: "яст мэлхий", example_sentence: "カメの おじいさんから もらった ハンカチ", example_sentence_reading: "Kame no ojiisan kara moratta hankachi", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "おじいさんから", hiragana: "おじいさんから", romaji: "ojiisan kara", english_meaning: "from Grandpa", mongolian_meaning: "өвөөгөөс", example_sentence: "カメの おじいさんから もらった ハンカチ", example_sentence_reading: "Kame no ojiisan kara moratta hankachi", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "もらった", hiragana: "もらった", romaji: "moratta", english_meaning: "received, was given (past of morau)", mongolian_meaning: "авсан, бэлгэнд авсан", example_sentence: "カメの おじいさんから もらった ハンカチ", example_sentence_reading: "Kame no ojiisan kara moratta hankachi", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "ハンカチを", hiragana: "はんかちを", romaji: "hankachi o", english_meaning: "handkerchief (object)", mongolian_meaning: "нусны алчуурыг", example_sentence: "ハンカチを おもい出しました。", example_sentence_reading: "Hankachi o omoidashimashita.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "おもい出しました", hiragana: "おもいだしました", romaji: "omoidashimashita", english_meaning: "remembered, recalled", mongolian_meaning: "саналаа, санаанд нь орлоо", example_sentence: "ハンカチを おもい出しました。", example_sentence_reading: "Hankachi o omoidashimashita.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "タコの", hiragana: "たこの", romaji: "tako no", english_meaning: "octopus's", mongolian_meaning: "наймаалжны", example_sentence: "タコの 目の まわりを そっと ふいてあげました。", example_sentence_reading: "Tako no me no mawari o sotto fuite agemashita.", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "目の", hiragana: "めの", romaji: "me no", english_meaning: "of the eyes", mongolian_meaning: "нүдний", example_sentence: "タコの 目の まわりを そっと ふいてあげました。", example_sentence_reading: "Tako no me no mawari o sotto fuite agemashita.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "まわりを", hiragana: "まわりを", romaji: "mawari o", english_meaning: "around, surroundings (object)", mongolian_meaning: "эргэн тойрныг", example_sentence: "タコの 目の まわりを そっと ふいてあげました。", example_sentence_reading: "Tako no me no mawari o sotto fuite agemashita.", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "そっと", hiragana: "そっと", romaji: "sotto", english_meaning: "gently, softly", mongolian_meaning: "зөөлхөн, аяархан", example_sentence: "そっと ふいてあげました。", example_sentence_reading: "Sotto fuite agemashita.", jlpt_level: "N3", part_of_speech: "adverb" },
  { japanese_word: "ふいてあげました", hiragana: "ふいてあげました", romaji: "fuite agemashita", english_meaning: "wiped (for someone)", mongolian_meaning: "арчиж өглөө", example_sentence: "タコの 目の まわりを そっと ふいてあげました。", example_sentence_reading: "Tako no me no mawari o sotto fuite agemashita.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "おれいに", hiragana: "おれいに", romaji: "orei ni", english_meaning: "in return, as a token of thanks", mongolian_meaning: "талархал болгож, хариу болгож", example_sentence: "タコは、おれいに、しんじゅを くれました。", example_sentence_reading: "Tako wa, orei ni, shinju o kuremashita.", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "きらきら", hiragana: "きらきら", romaji: "kirakira", english_meaning: "sparkling, glittering", mongolian_meaning: "гялалзан, гялтганан", example_sentence: "きらきら ひかる きれいな しんじゅ", example_sentence_reading: "Kirakira hikaru kirei na shinju", jlpt_level: "N4", part_of_speech: "adverb" },
  { japanese_word: "ひかる", hiragana: "ひかる", romaji: "hikaru", english_meaning: "to shine, glitter, sparkle", mongolian_meaning: "гэрэлтэх, гялалзах", example_sentence: "きらきら ひかる きれいな しんじゅ", example_sentence_reading: "Kirakira hikaru kirei na shinju", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "きれいな", hiragana: "きれいな", romaji: "kirei na", english_meaning: "beautiful, pretty", mongolian_meaning: "үзэсгэлэнтэй, гоё", example_sentence: "きれいな しんじゅを くれました。", example_sentence_reading: "Kirei na shinju o kuremashita.", jlpt_level: "N5", part_of_speech: "na-adjective" },
  { japanese_word: "しんじゅを", hiragana: "しんじゅを", romaji: "shinju o", english_meaning: "a pearl (object)", mongolian_meaning: "сувдыг", example_sentence: "きれいな しんじゅを くれました。", example_sentence_reading: "Kirei na shinju o kuremashita.", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "くれました", hiragana: "くれました", romaji: "kuremashita", english_meaning: "gave (to me / us)", mongolian_meaning: "өглөө, өгсөн", example_sentence: "きれいな しんじゅを くれました。", example_sentence_reading: "Kirei na shinju o kuremashita.", jlpt_level: "N5", part_of_speech: "verb" },
];

// 1. Export Excel file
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
const xlsxPath = path.join(__dirname, "bella-reading-toto-3-dictionary.xlsx");
XLSX.writeFile(wb, xlsxPath);
console.log(`Wrote ${xlsxPath} (${rows.length} words)`);

// 2. Insert into MongoDB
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

const title = "トトと タコ ③";
const doc = await BellaReading.findOneAndUpdate(
  { title },
  {
    $set: {
      title,
      titleJapanese: "きらきら しんじゅ",
      level: "beginner",
      description:
        "こまっている タコを たすけた トトの おはなしを よんで、しつもんに こたえよう！",
      rawText: RAW_TEXT,
      sentences,
      questions: QUESTIONS,
      order: 6,
      isPublished: true,
    },
    $unset: { coverImageUrl: "" },
  },
  { upsert: true, returnDocument: "after" }
);
console.log(`Upserted BellaReading: ${doc.title} (${doc._id})`);

let inserted = 0;
let skipped = 0;
for (const w of WORDS) {
  const exists = await DictionaryWord.exists({
    $or: [{ hiragana: w.hiragana }, { japanese_word: w.japanese_word }],
  });
  if (exists) {
    skipped++;
  } else {
    await DictionaryWord.create(w);
    inserted++;
  }
}
console.log(`Dictionary words: inserted=${inserted}, skipped=${skipped}`);

await mongoose.disconnect();
