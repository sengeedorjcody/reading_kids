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

const LESSONS = [
  {
    title: "うみへの ながい たび (5)",
    titleJapanese: "かあさんぐまの おはなし",
    level: "beginner",
    order: 3,
    description:
      "でっかい おすぐまの まんまえに 立ちふさがる かあさんぐまの おはなしを よんで、しつもんに こたえよう！",
    rawText: `ふいに、でっかい おすぐまが すがたを あらわした。
それでも かあさんぐまは、おもいきって、その まんまえに 立ちふさがる。
「なにか ようかい、え？」
「うんにゃ。ううふ……。」
かわいい 子ぐまと めすぐまを 見かけて、ちょいと いたずらしたく なって いた。
それが、ははぐまの あんまり すごい いきおいに、たじたじと なって しまった。
「なら、さっさと おゆきよ。さあ。」`,
    questions: [
      {
        question: "ふいに、だれが すがたを あらわしましたか？",
        questionTranslation: "Гэнэт хэн гарч ирсэн бэ?",
        options: ["でっかい おすぐま", "あざらし", "小さな とり", "おとうさん"],
        correctIndex: 0,
        explanation: "「ふいに、でっかい おすぐまが すがたを あらわした。」と かいて あります。",
      },
      {
        question: "かあさんぐまは おすぐまを 見て どう しましたか？",
        questionTranslation: "Ээж баавгай эр баавгайг хараад яасан бэ?",
        options: [
          "すぐに にげだした",
          "おもいきって、その まんまえに 立ちふさがった",
          "ゆきの なかに かくれた",
          "なきだした",
        ],
        correctIndex: 1,
        explanation: "「おもいきって、その まんまえに 立ちふさがる。」と かいて あります。",
      },
      {
        question: "おすぐまは はじめ なにを したく なって いましたか？",
        questionTranslation: "Эр баавгай эхэндээ юу хиймээр санагдсан бэ?",
        options: [
          "さかなを あげたく なった",
          "いっしょに ねたく なった",
          "ちょいと いたずらしたく なって いた",
          "うみに 帰りたく なった",
        ],
        correctIndex: 2,
        explanation: "「かわいい 子ぐまと めすぐまを 見かけて、ちょいと いたずらしたく なって いた。」と かいて あります。",
      },
      {
        question: "ははぐまの すごい いきおいに、おすぐまは どう なりましたか？",
        questionTranslation: "Ээж баавгайн сүртэй байдлаас болоод эр баавгай яасан бэ?",
        options: [
          "おこって とびかかった",
          "おおきく わらった",
          "ねむって しまった",
          "たじたじと なって しまった",
        ],
        correctIndex: 3,
        explanation: "「ははぐまの あんまり すごい いきおいに、たじたじと なって しまった。」と かいて あります。",
      },
    ],
  },
  {
    title: "うみへの ながい たび (6)",
    titleJapanese: "かあさんぐまの おはなし",
    level: "beginner",
    order: 4,
    description:
      "とうとう うみに ついた かあさんぐまと きょうだいの おはなしを よんで、しつもんに こたえよう！",
    rawText: `かあさんぐまの おもいは、まちがって いなかった。
なつかしい なみの 音。しおかぜの におい。
うみだ。うみに もどって きたのだ。
「ここが うみだよ。おまえたちが これから くらす ところ。しっかり およぎを おぼえるんだ。それから、えさとりもね。」
きょうだいは、うまれて はじめて 見る うみの ひろさに 目を みはった。
それから、そろって 大きく うなずいた。
「うん。」`,
    questions: [
      {
        question: "かあさんぐまが かんじた なつかしい ものは なんですか？",
        questionTranslation: "Ээж баавгайн санагалзсан танил зүйлс нь юу байсан бэ?",
        options: [
          "なみの 音と しおかぜの におい",
          "もりの 音と はなの におい",
          "あめの 音と つちの におい",
          "かみなりの 音",
        ],
        correctIndex: 0,
        explanation: "「なつかしい なみの 音。しおかぜの におい。」と かいて あります。",
      },
      {
        question: "かあさんぐまは うみで なにを おぼえるように いいましたか？",
        questionTranslation: "Ээж баавгай далайд юу сурах хэрэгтэй гэж хэлсэн бэ?",
        options: [
          "はしることと とぶこと",
          "およぎと えさとり",
          "あなほりと かけっこ",
          "うたと おどり",
        ],
        correctIndex: 1,
        explanation: "「しっかり およぎを おぼえるんだ。それから、えさとりもね。」と かいて あります。",
      },
      {
        question: "きょうだいは うまれて はじめて うみを 見て どう しましたか？",
        questionTranslation: "Хоёр бамбарууш анх удаа далайг хараад яасан бэ?",
        options: [
          "こわくて めに てを あてた",
          "すぐ もどりたいと いった",
          "うみの ひろさに 目を みはった",
          "ねて しまった",
        ],
        correctIndex: 2,
        explanation: "「うまれて はじめて 見る うみの ひろさに 目を みはった。」と かいて あります。",
      },
      {
        question: "きょうだいは さいごに なんと こたえましたか？",
        questionTranslation: "Хоёр бамбарууш эцэст нь юу гэж хариулсан бэ?",
        options: ["「いやだ。」", "「さむい。」", "「わからない。」", "「うん。」"],
        correctIndex: 3,
        explanation: "「それから、そろって 大きく うなずいた。『うん。』」と かいて あります。",
      },
    ],
  },
  {
    title: "うみへの ながい たび (7)",
    titleJapanese: "かあさんぐまの おはなし",
    level: "beginner",
    order: 5,
    description:
      "うみで すくすく そだった きょうだいの おはなしを よんで、しつもんに こたえよう！",
    rawText: `それから、二年半ばかりが すぎる。
きょうだいは、青い 大きな うみを あいてに、すくすく そだった。
えさとりも うまく なり、おいしい あざらしも たっぷり とって、もう 一人前だ。
よく ねむり、おきると ふたりで ふざけあい、うみへ はいって しっかり およぎ、よく たべては 日なたぼっこも ゆっくりと。
このように して、何百 何千もの 白くまの 親子が、きたの うみで、きょうも くらして いる……。`,
    questions: [
      {
        question: "あれから どのくらいの じかんが すぎましたか？",
        questionTranslation: "Түүнээс хойш хэр хугацаа өнгөрсөн бэ?",
        options: ["一か月ばかり", "二年半ばかり", "十年ばかり", "三日ばかり"],
        correctIndex: 1,
        explanation: "「それから、二年半ばかりが すぎる。」と かいて あります。",
      },
      {
        question: "きょうだいは なにを たっぷり とって、一人前に なりましたか？",
        questionTranslation: "Хоёр бамбарууш юуг элбэг барьж бие даасан болсон бэ?",
        options: ["おいしい あざらし", "りんご", "きのみ", "とり"],
        correctIndex: 0,
        explanation: "「おいしい あざらしも たっぷり とって、もう 一人前だ。」と かいて あります。",
      },
      {
        question: "きょうだいは よく たべた あと、なにを ゆっくりと しますか？",
        questionTranslation: "Тэд сайтар идсэнийхээ дараа юуг тайван хийдэг вэ?",
        options: ["あなほり", "かけっこ", "日なたぼっこ", "やまのぼり"],
        correctIndex: 2,
        explanation: "「よく たべては 日なたぼっこも ゆっくりと。」と かいて あります。",
      },
      {
        question: "何百 何千もの 白くまの 親子は、どこの うみで くらして いますか？",
        questionTranslation: "Олон зуу, олон мянган цагаан баавгайн ээж үрс аль далайд амьдарч байна вэ?",
        options: ["みなみの うみ", "にしの うみ", "ひがしの うみ", "きたの うみ"],
        correctIndex: 3,
        explanation: "「何百 何千もの 白くまの 親子が、きたの うみで、きょうも くらして いる……。」と かいて あります。",
      },
    ],
  },
];

// All clickable vocabulary tokens across parts 5, 6, and 7
const WORDS = [
  // ── Part 5 ──
  { japanese_word: "ふいに", hiragana: "ふいに", romaji: "fui ni", english_meaning: "suddenly, unexpectedly", mongolian_meaning: "гэнэт, санамсаргүйгээр", example_sentence: "ふいに、でっかい おすぐまが すがたを あらわした。", example_sentence_reading: "Fui ni, dekkai osuguma ga sugata o arawashita.", jlpt_level: "N3", part_of_speech: "adverb" },
  { japanese_word: "でっかい", hiragana: "でっかい", romaji: "dekkai", english_meaning: "huge, gigantic", mongolian_meaning: "аварга том, маш том", example_sentence: "でっかい おすぐまが すがたを あらわした。", example_sentence_reading: "Dekkai osuguma ga sugata o arawashita.", jlpt_level: "N3", part_of_speech: "i-adjective" },
  { japanese_word: "おすぐまが", hiragana: "おすぐまが", romaji: "osuguma ga", english_meaning: "male bear (subject)", mongolian_meaning: "эр баавгай", example_sentence: "でっかい おすぐまが すがたを あらわした。", example_sentence_reading: "Dekkai osuguma ga sugata o arawashita.", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "すがたを", hiragana: "すがたを", romaji: "sugata o", english_meaning: "figure, appearance (object)", mongolian_meaning: "дүр төрхөө, бараагаа", example_sentence: "すがたを あらわした。", example_sentence_reading: "Sugata o arawashita.", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "あらわした", hiragana: "あらわした", romaji: "arawashita", english_meaning: "appeared, showed up (sugata o arawasu)", mongolian_meaning: "гарч ирсэн, ил гарсан", example_sentence: "おすぐまが すがたを あらわした。", example_sentence_reading: "Osuguma ga sugata o arawashita.", jlpt_level: "N3", part_of_speech: "verb" },
  { japanese_word: "それでも", hiragana: "それでも", romaji: "sore demo", english_meaning: "even so, nevertheless", mongolian_meaning: "гэсэн хэдий ч, тийм боловч", example_sentence: "それでも かあさんぐまは、立ちふさがる。", example_sentence_reading: "Sore demo kaasanguma wa, tachifusagaru.", jlpt_level: "N4", part_of_speech: "conjunction" },
  { japanese_word: "おもいきって", hiragana: "おもいきって", romaji: "omoikitte", english_meaning: "boldly, decisively, with all one's courage", mongolian_meaning: "зориг шулуудан, шийдэмгийгээр", example_sentence: "おもいきって、その まんまえに 立ちふさがる。", example_sentence_reading: "Omoikitte, sono manmae ni tachifusagaru.", jlpt_level: "N3", part_of_speech: "adverb" },
  { japanese_word: "その", hiragana: "その", romaji: "sono", english_meaning: "that, its", mongolian_meaning: "түүний, тэр", example_sentence: "その まんまえに 立ちふさがる。", example_sentence_reading: "Sono manmae ni tachifusagaru.", jlpt_level: "N5", part_of_speech: "pre-noun adjectival" },
  { japanese_word: "まんまえに", hiragana: "まんまえに", romaji: "manmae ni", english_meaning: "right in front of", mongolian_meaning: "яг өмнө нь, яг урд нь", example_sentence: "その まんまえに 立ちふさがる。", example_sentence_reading: "Sono manmae ni tachifusagaru.", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "立ちふさがる", hiragana: "たちふさがる", romaji: "tachifusagaru", english_meaning: "to stand in the way, block the path", mongolian_meaning: "зам хаан зогсох, хөндөлсөн зогсох", example_sentence: "その まんまえに 立ちふさがる。", example_sentence_reading: "Sono manmae ni tachifusagaru.", jlpt_level: "N2", part_of_speech: "verb" },
  { japanese_word: "なにか", hiragana: "なにか", romaji: "nanika", english_meaning: "something, anything", mongolian_meaning: "ямар нэгэн зүйл, юу", example_sentence: "「なにか ようかい、え？」", example_sentence_reading: "Nanika you kai, e?", jlpt_level: "N5", part_of_speech: "pronoun" },
  { japanese_word: "ようかい", hiragana: "ようかい", romaji: "you kai", english_meaning: "do you have business (with us)?", mongolian_meaning: "хэрэг байна уу?, юун хэрэг вэ?", example_sentence: "「なにか ようかい、え？」", example_sentence_reading: "Nanika you kai, e?", jlpt_level: "N3", part_of_speech: "expression" },
  { japanese_word: "え", hiragana: "え", romaji: "e", english_meaning: "eh? huh? (challenging tone)", mongolian_meaning: "аан?, юу гээч?", example_sentence: "「なにか ようかい、え？」", example_sentence_reading: "Nanika you kai, e?", jlpt_level: "N4", part_of_speech: "interjection" },
  { japanese_word: "うんにゃ", hiragana: "うんにゃ", romaji: "unnya", english_meaning: "nah, nope (casual 'no')", mongolian_meaning: "үгүй ээ, үгүй дээ", example_sentence: "「うんにゃ。ううふ……。」", example_sentence_reading: "Unnya. Uufu...", jlpt_level: "N3", part_of_speech: "interjection" },
  { japanese_word: "ううふ", hiragana: "ううふ", romaji: "uufu", english_meaning: "um, er (nervous bear grunt)", mongolian_meaning: "өө, хмм (баавгайн сандарсан дуу)", example_sentence: "「うんにゃ。ううふ……。」", example_sentence_reading: "Unnya. Uufu...", jlpt_level: "N3", part_of_speech: "interjection" },
  { japanese_word: "かわいい", hiragana: "かわいい", romaji: "kawaii", english_meaning: "cute, adorable", mongolian_meaning: "хөөрхөн, өхөөрдөм", example_sentence: "かわいい 子ぐまと めすぐまを 見かけて、", example_sentence_reading: "Kawaii koguma to mesuguma o mikakete,", jlpt_level: "N5", part_of_speech: "i-adjective" },
  { japanese_word: "子ぐまと", hiragana: "こぐまと", romaji: "koguma to", english_meaning: "bear cub(s) and", mongolian_meaning: "бамбарууш болон", example_sentence: "かわいい 子ぐまと めすぐまを 見かけて、", example_sentence_reading: "Kawaii koguma to mesuguma o mikakete,", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "めすぐまを", hiragana: "めすぐまを", romaji: "mesuguma o", english_meaning: "female bear (object)", mongolian_meaning: "эм баавгайг", example_sentence: "かわいい 子ぐまと めすぐまを 見かけて、", example_sentence_reading: "Kawaii koguma to mesuguma o mikakete,", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "見かけて", hiragana: "みかけて", romaji: "mikakete", english_meaning: "happening to see, spotting (from mikakeru)", mongolian_meaning: "олж хараад, таарч хараад", example_sentence: "子ぐまと めすぐまを 見かけて、", example_sentence_reading: "Koguma to mesuguma o mikakete,", jlpt_level: "N3", part_of_speech: "verb" },
  { japanese_word: "ちょいと", hiragana: "ちょいと", romaji: "choito", english_meaning: "just a little, slightly (casual chotto)", mongolian_meaning: "жаахан, бага зэрэг", example_sentence: "ちょいと いたずらしたく なって いた。", example_sentence_reading: "Choito itazurashitaku natte ita.", jlpt_level: "N3", part_of_speech: "adverb" },
  { japanese_word: "いたずらしたく", hiragana: "いたずらしたく", romaji: "itazurashitaku", english_meaning: "wanting to play a prank / tease", mongolian_meaning: "шогломоор, дэггүйтмээр", example_sentence: "ちょいと いたずらしたく なって いた。", example_sentence_reading: "Choito itazurashitaku natte ita.", jlpt_level: "N3", part_of_speech: "verb" },
  { japanese_word: "なって", hiragana: "なって", romaji: "natte", english_meaning: "becoming (te-form of naru)", mongolian_meaning: "болж, болоод", example_sentence: "いたずらしたく なって いた。", example_sentence_reading: "Itazurashitaku natte ita.", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "いた", hiragana: "いた", romaji: "ita", english_meaning: "was (past of iru)", mongolian_meaning: "байсан", example_sentence: "いたずらしたく なって いた。", example_sentence_reading: "Itazurashitaku natte ita.", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "それが", hiragana: "それが", romaji: "sore ga", english_meaning: "however, but then", mongolian_meaning: "гэтэл, харин", example_sentence: "それが、ははぐまの いきおいに、たじたじと なって しまった。", example_sentence_reading: "Sore ga, hahaguma no ikioi ni, tajitaji to natte shimatta.", jlpt_level: "N4", part_of_speech: "conjunction" },
  { japanese_word: "ははぐまの", hiragana: "ははぐまの", romaji: "hahaguma no", english_meaning: "of the mother bear", mongolian_meaning: "эх баавгайн", example_sentence: "ははぐまの あんまり すごい いきおいに、", example_sentence_reading: "Hahaguma no anmari sugoi ikioi ni,", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "あんまり", hiragana: "あんまり", romaji: "anmari", english_meaning: "so very, too much", mongolian_meaning: "дэндүү, хэтэрхий", example_sentence: "あんまり すごい いきおいに、", example_sentence_reading: "Anmari sugoi ikioi ni,", jlpt_level: "N4", part_of_speech: "adverb" },
  { japanese_word: "すごい", hiragana: "すごい", romaji: "sugoi", english_meaning: "tremendous, fierce, amazing", mongolian_meaning: "айхтар, сүртэй, гайхалтай", example_sentence: "あんまり すごい いきおいに、", example_sentence_reading: "Anmari sugoi ikioi ni,", jlpt_level: "N4", part_of_speech: "i-adjective" },
  { japanese_word: "いきおいに", hiragana: "いきおいに", romaji: "ikioi ni", english_meaning: "by the force / fierceness / vigor", mongolian_meaning: "эрч хүчинд, сүрдмээр байдалд нь", example_sentence: "ははぐまの あんまり すごい いきおいに、", example_sentence_reading: "Hahaguma no anmari sugoi ikioi ni,", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "たじたじと", hiragana: "たじたじと", romaji: "tajitaji to", english_meaning: "flinching, recoiling, overwhelmed", mongolian_meaning: "сандарч ухраад, сүрдэж балмагдаад", example_sentence: "たじたじと なって しまった。", example_sentence_reading: "Tajitaji to natte shimatta.", jlpt_level: "N2", part_of_speech: "adverb" },
  { japanese_word: "しまった", hiragana: "しまった", romaji: "shimatta", english_meaning: "ended up (doing)", mongolian_meaning: "болчихсон, -чихлаа", example_sentence: "たじたじと なって しまった。", example_sentence_reading: "Tajitaji to natte shimatta.", jlpt_level: "N4", part_of_speech: "auxiliary verb" },
  { japanese_word: "なら", hiragana: "なら", romaji: "nara", english_meaning: "if so, then", mongolian_meaning: "тийм бол, тэгвэл", example_sentence: "「なら、さっさと おゆきよ。さあ。」", example_sentence_reading: "Nara, sassato oyuki yo. Saa.", jlpt_level: "N4", part_of_speech: "conjunction" },
  { japanese_word: "さっさと", hiragana: "さっさと", romaji: "sassato", english_meaning: "quickly, right away, off you go", mongolian_meaning: "хурдан, тэр дор нь, хурдхан", example_sentence: "「なら、さっさと おゆきよ。さあ。」", example_sentence_reading: "Nara, sassato oyuki yo. Saa.", jlpt_level: "N3", part_of_speech: "adverb" },
  { japanese_word: "おゆきよ", hiragana: "おゆきよ", romaji: "oyuki yo", english_meaning: "go on now! be off with you!", mongolian_meaning: "явж үз!, зайлж яв!", example_sentence: "「なら、さっさと おゆきよ。さあ。」", example_sentence_reading: "Nara, sassato oyuki yo. Saa.", jlpt_level: "N3", part_of_speech: "expression" },
  { japanese_word: "さあ", hiragana: "さあ", romaji: "saa", english_meaning: "come on! go on!", mongolian_meaning: "за, алив!", example_sentence: "「なら、さっさと おゆきよ。さあ。」", example_sentence_reading: "Nara, sassato oyuki yo. Saa.", jlpt_level: "N5", part_of_speech: "interjection" },

  // ── Part 6 ──
  { japanese_word: "かあさんぐまの", hiragana: "かあさんぐまの", romaji: "kaasanguma no", english_meaning: "mother bear's", mongolian_meaning: "ээж баавгайн", example_sentence: "かあさんぐまの おもいは、まちがって いなかった。", example_sentence_reading: "Kaasanguma no omoi wa, machigatte inakatta.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "おもいは", hiragana: "おもいは", romaji: "omoi wa", english_meaning: "feeling, thought, hunch (topic)", mongolian_meaning: "бодол нь, мэдрэмж нь", example_sentence: "かあさんぐまの おもいは、まちがって いなかった。", example_sentence_reading: "Kaasanguma no omoi wa, machigatte inakatta.", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "まちがって", hiragana: "まちがって", romaji: "machigatte", english_meaning: "being mistaken / wrong", mongolian_meaning: "андуурч, буруу байж", example_sentence: "おもいは、まちがって いなかった。", example_sentence_reading: "Omoi wa, machigatte inakatta.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "いなかった", hiragana: "いなかった", romaji: "inakatta", english_meaning: "was not", mongolian_meaning: "байгаагүй", example_sentence: "まちがって いなかった。", example_sentence_reading: "Machigatte inakatta.", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "なつかしい", hiragana: "なつかしい", romaji: "natsukashii", english_meaning: "nostalgic, fondly remembered, familiar", mongolian_meaning: "санагалзсан, дотно танил", example_sentence: "なつかしい なみの 音。", example_sentence_reading: "Natsukashii nami no oto.", jlpt_level: "N3", part_of_speech: "i-adjective" },
  { japanese_word: "なみの", hiragana: "なみの", romaji: "nami no", english_meaning: "of waves", mongolian_meaning: "давалгааны", example_sentence: "なつかしい なみの 音。", example_sentence_reading: "Natsukashii nami no oto.", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "音", hiragana: "おと", romaji: "oto", english_meaning: "sound", mongolian_meaning: "дуу, чимээ", example_sentence: "なつかしい なみの 音。", example_sentence_reading: "Natsukashii nami no oto.", jlpt_level: "N4", part_of_speech: "noun" },
  { japanese_word: "しおかぜの", hiragana: "しおかぜの", romaji: "shiokaze no", english_meaning: "of the sea breeze", mongolian_meaning: "далайн салхины", example_sentence: "しおかぜの におい。", example_sentence_reading: "Shiokaze no nioi.", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "におい", hiragana: "におい", romaji: "nioi", english_meaning: "smell, scent", mongolian_meaning: "үнэр", example_sentence: "しおかぜの におい。", example_sentence_reading: "Shiokaze no nioi.", jlpt_level: "N4", part_of_speech: "noun" },
  { japanese_word: "うみだ", hiragana: "うみだ", romaji: "umi da", english_meaning: "it's the sea!", mongolian_meaning: "далай байна!", example_sentence: "うみだ。うみに もどって きたのだ。", example_sentence_reading: "Umi da. Umi ni modotte kita no da.", jlpt_level: "N5", part_of_speech: "expression" },
  { japanese_word: "うみに", hiragana: "うみに", romaji: "umi ni", english_meaning: "to the sea", mongolian_meaning: "далайд, далай руу", example_sentence: "うみに もどって きたのだ。", example_sentence_reading: "Umi ni modotte kita no da.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "もどって", hiragana: "もどって", romaji: "modotte", english_meaning: "returning (te-form of modoru)", mongolian_meaning: "буцаж, эргэн ирж", example_sentence: "うみに もどって きたのだ。", example_sentence_reading: "Umi ni modotte kita no da.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "きたのだ", hiragana: "きたのだ", romaji: "kita no da", english_meaning: "have come (explanatory)", mongolian_meaning: "ирсэн байна, ирлээ шүү дээ", example_sentence: "うみに もどって きたのだ。", example_sentence_reading: "Umi ni modotte kita no da.", jlpt_level: "N4", part_of_speech: "expression" },
  { japanese_word: "ここが", hiragana: "ここが", romaji: "koko ga", english_meaning: "here is / this place is", mongolian_meaning: "энэ газар бол, энд", example_sentence: "「ここが うみだよ。」", example_sentence_reading: "Koko ga umi da yo.", jlpt_level: "N5", part_of_speech: "pronoun + particle" },
  { japanese_word: "うみだよ", hiragana: "うみだよ", romaji: "umi da yo", english_meaning: "it's the sea, you know!", mongolian_meaning: "далай шүү дээ!", example_sentence: "「ここが うみだよ。」", example_sentence_reading: "Koko ga umi da yo.", jlpt_level: "N5", part_of_speech: "expression" },
  { japanese_word: "おまえたちが", hiragana: "おまえたちが", romaji: "omaetachi ga", english_meaning: "you (plural, affectionate from parent)", mongolian_meaning: "та хоёр, та нар", example_sentence: "おまえたちが これから くらす ところ。", example_sentence_reading: "Omaetachi ga korekara kurasu tokoro.", jlpt_level: "N3", part_of_speech: "pronoun + particle" },
  { japanese_word: "これから", hiragana: "これから", romaji: "korekara", english_meaning: "from now on", mongolian_meaning: "одооноос хойш, цаашид", example_sentence: "おまえたちが これから くらす ところ。", example_sentence_reading: "Omaetachi ga korekara kurasu tokoro.", jlpt_level: "N5", part_of_speech: "adverb" },
  { japanese_word: "くらす", hiragana: "くらす", romaji: "kurasu", english_meaning: "to live, spend one's life", mongolian_meaning: "амьдрах, аж төрөх", example_sentence: "これから くらす ところ。", example_sentence_reading: "Korekara kurasu tokoro.", jlpt_level: "N3", part_of_speech: "verb" },
  { japanese_word: "ところ", hiragana: "ところ", romaji: "tokoro", english_meaning: "place", mongolian_meaning: "газар", example_sentence: "これから くらす ところ。", example_sentence_reading: "Korekara kurasu tokoro.", jlpt_level: "N5", part_of_speech: "noun" },
  { japanese_word: "およぎを", hiragana: "およぎを", romaji: "oyogi o", english_meaning: "swimming (object)", mongolian_meaning: "сэлэхийг, усанд сэлэхийг", example_sentence: "しっかり およぎを おぼえるんだ。", example_sentence_reading: "Shikkari oyogi o oboeru n da.", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "おぼえるんだ", hiragana: "おぼえるんだ", romaji: "oboeru n da", english_meaning: "you must learn / remember", mongolian_meaning: "сурах хэрэгтэй шүү", example_sentence: "しっかり およぎを おぼえるんだ。", example_sentence_reading: "Shikkari oyogi o oboeru n da.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "それから", hiragana: "それから", romaji: "sorekara", english_meaning: "and then, also, after that", mongolian_meaning: "тэгээд, бас, түүний дараа", example_sentence: "それから、えさとりもね。", example_sentence_reading: "Sorekara, esatori mo ne.", jlpt_level: "N5", part_of_speech: "conjunction" },
  { japanese_word: "えさとりもね", hiragana: "えさとりもね", romaji: "esatori mo ne", english_meaning: "and hunting/catching food too", mongolian_meaning: "мөн хоол олж идэхийг ч бас шүү", example_sentence: "それから、えさとりもね。", example_sentence_reading: "Sorekara, esatori mo ne.", jlpt_level: "N3", part_of_speech: "expression" },
  { japanese_word: "きょうだいは", hiragana: "きょうだいは", romaji: "kyoudai wa", english_meaning: "the siblings (topic)", mongolian_meaning: "ах дүү хоёр нь", example_sentence: "きょうだいは、うみの ひろさに 目を みはった。", example_sentence_reading: "Kyoudai wa, umi no hirosa ni me o mihatta.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "うまれて", hiragana: "うまれて", romaji: "umarete", english_meaning: "since being born (umarete hajimete: for the first time in life)", mongolian_meaning: "төрснөөс хойш (урьд өмнө нь)", example_sentence: "うまれて はじめて 見る うみ", example_sentence_reading: "Umarete hajimete miru umi", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "はじめて", hiragana: "はじめて", romaji: "hajimete", english_meaning: "for the first time", mongolian_meaning: "анх удаа", example_sentence: "うまれて はじめて 見る うみ", example_sentence_reading: "Umarete hajimete miru umi", jlpt_level: "N5", part_of_speech: "adverb" },
  { japanese_word: "見る", hiragana: "みる", romaji: "miru", english_meaning: "to see, look at", mongolian_meaning: "харах, үзэх", example_sentence: "はじめて 見る うみの ひろさ", example_sentence_reading: "Hajimete miru umi no hirosa", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "うみの", hiragana: "うみの", romaji: "umi no", english_meaning: "of the sea", mongolian_meaning: "далайн", example_sentence: "うみの ひろさに 目を みはった。", example_sentence_reading: "Umi no hirosa ni me o mihatta.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "ひろさに", hiragana: "ひろさに", romaji: "hirosa ni", english_meaning: "at the vastness / wideness", mongolian_meaning: "уудам өргөн байдалд нь", example_sentence: "うみの ひろさに 目を みはった。", example_sentence_reading: "Umi no hirosa ni me o mihatta.", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "みはった", hiragana: "みはった", romaji: "mihatta", english_meaning: "opened wide in amazement (me o miharu)", mongolian_meaning: "гайхан бүлтийлгэсэн (目を みはる = нүдээ том болгон гайхах)", example_sentence: "うみの ひろさに 目を みはった。", example_sentence_reading: "Umi no hirosa ni me o mihatta.", jlpt_level: "N2", part_of_speech: "verb" },
  { japanese_word: "そろって", hiragana: "そろって", romaji: "sorotte", english_meaning: "together, in unison, both of them", mongolian_meaning: "хоёулаа зэрэг, нэгэн зэрэг", example_sentence: "それから、そろって 大きく うなずいた。", example_sentence_reading: "Sorekara, sorotte ookiku unazuita.", jlpt_level: "N3", part_of_speech: "adverb" },
  { japanese_word: "大きく", hiragana: "おおきく", romaji: "ookiku", english_meaning: "greatly, deeply, big", mongolian_meaning: "томоор, гүн", example_sentence: "そろって 大きく うなずいた。", example_sentence_reading: "Sorotte ookiku unazuita.", jlpt_level: "N5", part_of_speech: "adverb" },
  { japanese_word: "うなずいた", hiragana: "うなずいた", romaji: "unazuita", english_meaning: "nodded (past of unazuku)", mongolian_meaning: "толгой дохисон", example_sentence: "そろって 大きく うなずいた。", example_sentence_reading: "Sorotte ookiku unazuita.", jlpt_level: "N3", part_of_speech: "verb" },
  { japanese_word: "うん", hiragana: "うん", romaji: "un", english_meaning: "yeah, yes (casual)", mongolian_meaning: "за, тийм ээ", example_sentence: "「うん。」", example_sentence_reading: "Un.", jlpt_level: "N5", part_of_speech: "interjection" },

  // ── Part 7 ──
  { japanese_word: "二年半ばかりが", hiragana: "にねんはんばかりが", romaji: "ninen han bakari ga", english_meaning: "about two and a half years", mongolian_meaning: "хоёр жил хагас орчим", example_sentence: "それから、二年半ばかりが すぎる。", example_sentence_reading: "Sorekara, ninen han bakari ga sugiru.", jlpt_level: "N3", part_of_speech: "expression" },
  { japanese_word: "すぎる", hiragana: "すぎる", romaji: "sugiru", english_meaning: "to pass (time)", mongolian_meaning: "өнгөрөх", example_sentence: "それから、二年半ばかりが すぎる。", example_sentence_reading: "Sorekara, ninen han bakari ga sugiru.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "青い", hiragana: "あおい", romaji: "aoi", english_meaning: "blue", mongolian_meaning: "цэнхэр, хөх", example_sentence: "青い 大きな うみを あいてに、", example_sentence_reading: "Aoi ookina umi o aite ni,", jlpt_level: "N5", part_of_speech: "i-adjective" },
  { japanese_word: "大きな", hiragana: "おおきな", romaji: "ookina", english_meaning: "big, large", mongolian_meaning: "том, уудам", example_sentence: "青い 大きな うみを あいてに、", example_sentence_reading: "Aoi ookina umi o aite ni,", jlpt_level: "N5", part_of_speech: "pre-noun adjectival" },
  { japanese_word: "うみを", hiragana: "うみを", romaji: "umi o", english_meaning: "the sea (object)", mongolian_meaning: "далайг", example_sentence: "青い 大きな うみを あいてに、", example_sentence_reading: "Aoi ookina umi o aite ni,", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "あいてに", hiragana: "あいてに", romaji: "aite ni", english_meaning: "with ... as a companion/playground", mongolian_meaning: "хань болгон, хамтдаа", example_sentence: "青い 大きな うみを あいてに、すくすく そだった。", example_sentence_reading: "Aoi ookina umi o aite ni, sukusuku sodatta.", jlpt_level: "N3", part_of_speech: "expression" },
  { japanese_word: "すくすく", hiragana: "すくすく", romaji: "sukusuku", english_meaning: "rapidly and healthily (growing)", mongolian_meaning: "эрүүл саруул, хурдан өсөж торнин", example_sentence: "すくすく そだった。", example_sentence_reading: "Sukusuku sodatta.", jlpt_level: "N3", part_of_speech: "adverb" },
  { japanese_word: "そだった", hiragana: "そだった", romaji: "sodatta", english_meaning: "grew up (past of sodatsu)", mongolian_meaning: "өссөн, бойжсон", example_sentence: "すくすく そだった。", example_sentence_reading: "Sukusuku sodatta.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "えさとりも", hiragana: "えさとりも", romaji: "esatori mo", english_meaning: "hunting/catching food too", mongolian_meaning: "ан хийж хоол олохдоо ч", example_sentence: "えさとりも うまく なり、", example_sentence_reading: "Esatori mo umaku nari,", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "うまく", hiragana: "うまく", romaji: "umaku", english_meaning: "well, skillfully", mongolian_meaning: "сайн, чадварлаг", example_sentence: "えさとりも うまく なり、", example_sentence_reading: "Esatori mo umaku nari,", jlpt_level: "N4", part_of_speech: "adverb" },
  { japanese_word: "なり", hiragana: "なり", romaji: "nari", english_meaning: "becoming (stem of naru)", mongolian_meaning: "болж", example_sentence: "えさとりも うまく なり、", example_sentence_reading: "Esatori mo umaku nari,", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "おいしい", hiragana: "おいしい", romaji: "oishii", english_meaning: "delicious, tasty", mongolian_meaning: "амттай", example_sentence: "おいしい あざらしも たっぷり とって、", example_sentence_reading: "Oishii azarashi mo tappuri totte,", jlpt_level: "N5", part_of_speech: "i-adjective" },
  { japanese_word: "あざらしも", hiragana: "あざらしも", romaji: "azarashi mo", english_meaning: "seals too", mongolian_meaning: "далайн хавыг ч", example_sentence: "おいしい あざらしも たっぷり とって、", example_sentence_reading: "Oishii azarashi mo tappuri totte,", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "たっぷり", hiragana: "たっぷり", romaji: "tappuri", english_meaning: "plenty, lots of", mongolian_meaning: "элбэг дэлбэг, ихээр", example_sentence: "おいしい あざらしも たっぷり とって、", example_sentence_reading: "Oishii azarashi mo tappuri totte,", jlpt_level: "N3", part_of_speech: "adverb" },
  { japanese_word: "とって", hiragana: "とって", romaji: "totte", english_meaning: "catching, taking (te-form of toru)", mongolian_meaning: "барьж, авч", example_sentence: "あざらしも たっぷり とって、", example_sentence_reading: "Azarashi mo tappuri totte,", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "もう", hiragana: "もう", romaji: "mou", english_meaning: "already", mongolian_meaning: "аль хэдийн, одоо", example_sentence: "もう 一人前だ。", example_sentence_reading: "Mou ichininmae da.", jlpt_level: "N5", part_of_speech: "adverb" },
  { japanese_word: "一人前だ", hiragana: "いちにんまえだ", romaji: "ichininmae da", english_meaning: "full-fledged, grown up, independent", mongolian_meaning: "бие даасан, том болсон", example_sentence: "もう 一人前だ。", example_sentence_reading: "Mou ichininmae da.", jlpt_level: "N3", part_of_speech: "noun" },
  { japanese_word: "よく", hiragana: "よく", romaji: "yoku", english_meaning: "well, soundly, a lot", mongolian_meaning: "сайн, сайтар", example_sentence: "よく ねむり、よく たべては", example_sentence_reading: "Yoku nemuri, yoku tabete wa", jlpt_level: "N5", part_of_speech: "adverb" },
  { japanese_word: "ねむり", hiragana: "ねむり", romaji: "nemuri", english_meaning: "sleeping (stem of nemuru)", mongolian_meaning: "унтаж", example_sentence: "よく ねむり、おきると ふたりで ふざけあい、", example_sentence_reading: "Yoku nemuri, okiru to futari de fuzakeai,", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "おきると", hiragana: "おきると", romaji: "okiru to", english_meaning: "when they wake up", mongolian_meaning: "сэрэхээрээ, босохоороо", example_sentence: "おきると ふたりで ふざけあい、", example_sentence_reading: "Okiru to futari de fuzakeai,", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "ふたりで", hiragana: "ふたりで", romaji: "futari de", english_meaning: "the two of them together", mongolian_meaning: "хоёулаа хамт", example_sentence: "ふたりで ふざけあい、", example_sentence_reading: "Futari de fuzakeai,", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "ふざけあい", hiragana: "ふざけあい", romaji: "fuzakeai", english_meaning: "playing around / roughhousing together", mongolian_meaning: "тоглож ноцолдон, эрхлэн наадаж", example_sentence: "ふたりで ふざけあい、", example_sentence_reading: "Futari de fuzakeai,", jlpt_level: "N3", part_of_speech: "verb" },
  { japanese_word: "はいって", hiragana: "はいって", romaji: "haitte", english_meaning: "entering, going into (te-form of hairu)", mongolian_meaning: "орж, ороод", example_sentence: "うみへ はいって しっかり およぎ、", example_sentence_reading: "Umi e haitte shikkari oyogi,", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "およぎ", hiragana: "およぎ", romaji: "oyogi", english_meaning: "swimming (stem of oyogu)", mongolian_meaning: "сэлж", example_sentence: "うみへ はいって しっかり およぎ、", example_sentence_reading: "Umi e haitte shikkari oyogi,", jlpt_level: "N5", part_of_speech: "verb" },
  { japanese_word: "たべては", hiragana: "たべては", romaji: "tabete wa", english_meaning: "after eating, eating and then", mongolian_meaning: "идэж аваад, идсэнийхээ дараа", example_sentence: "よく たべては 日なたぼっこも ゆっくりと。", example_sentence_reading: "Yoku tabete wa hinatabokko mo yukkuri to.", jlpt_level: "N4", part_of_speech: "verb" },
  { japanese_word: "日なたぼっこも", hiragana: "ひなたぼっこも", romaji: "hinatabokko mo", english_meaning: "basking in the sun too", mongolian_meaning: "наранд ээх нь ч бас", example_sentence: "よく たべては 日なたぼっこも ゆっくりと。", example_sentence_reading: "Yoku tabete wa hinatabokko mo yukkuri to.", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "ゆっくりと", hiragana: "ゆっくりと", romaji: "yukkuri to", english_meaning: "slowly, leisurely, unhurriedly", mongolian_meaning: "тайван, аажуухан", example_sentence: "日なたぼっこも ゆっくりと。", example_sentence_reading: "Hinatabokko mo yukkuri to.", jlpt_level: "N5", part_of_speech: "adverb" },
  { japanese_word: "このように", hiragana: "このように", romaji: "kono you ni", english_meaning: "in this way, like this", mongolian_meaning: "ийнхүү, ийм байдлаар", example_sentence: "このように して、白くまの 親子が くらして いる。", example_sentence_reading: "Kono you ni shite, shirokuma no oyako ga kurashite iru.", jlpt_level: "N4", part_of_speech: "expression" },
  { japanese_word: "何百", hiragana: "なんびゃく", romaji: "nanbyaku", english_meaning: "hundreds of", mongolian_meaning: "олон зуун", example_sentence: "何百 何千もの 白くまの 親子が、", example_sentence_reading: "Nanbyaku nanzen mo no shirokuma no oyako ga,", jlpt_level: "N4", part_of_speech: "noun" },
  { japanese_word: "何千もの", hiragana: "なんぜんもの", romaji: "nanzen mo no", english_meaning: "thousands of", mongolian_meaning: "олон мянган", example_sentence: "何百 何千もの 白くまの 親子が、", example_sentence_reading: "Nanbyaku nanzen mo no shirokuma no oyako ga,", jlpt_level: "N4", part_of_speech: "expression" },
  { japanese_word: "白くまの", hiragana: "しろくまの", romaji: "shirokuma no", english_meaning: "of polar bears", mongolian_meaning: "цагаан баавгайн", example_sentence: "白くまの 親子が、きたの うみで くらして いる。", example_sentence_reading: "Shirokuma no oyako ga, kita no umi de kurashite iru.", jlpt_level: "N4", part_of_speech: "noun + particle" },
  { japanese_word: "親子が", hiragana: "おやこが", romaji: "oyako ga", english_meaning: "parent and child(ren) (subject)", mongolian_meaning: "ээж үрс, эцэг эх ба хүүхэд", example_sentence: "白くまの 親子が、きたの うみで くらして いる。", example_sentence_reading: "Shirokuma no oyako ga, kita no umi de kurashite iru.", jlpt_level: "N3", part_of_speech: "noun + particle" },
  { japanese_word: "きたの", hiragana: "きたの", romaji: "kita no", english_meaning: "of the north, northern", mongolian_meaning: "хойд зүгийн, умардын", example_sentence: "きたの うみで、きょうも くらして いる。", example_sentence_reading: "Kita no umi de, kyou mo kurashite iru.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "うみで", hiragana: "うみで", romaji: "umi de", english_meaning: "in/at the sea", mongolian_meaning: "далайд", example_sentence: "きたの うみで、きょうも くらして いる。", example_sentence_reading: "Kita no umi de, kyou mo kurashite iru.", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "きょうも", hiragana: "きょうも", romaji: "kyou mo", english_meaning: "today too", mongolian_meaning: "өнөөдөр ч бас", example_sentence: "きょうも くらして いる……。", example_sentence_reading: "Kyou mo kurashite iru...", jlpt_level: "N5", part_of_speech: "noun + particle" },
  { japanese_word: "くらして", hiragana: "くらして", romaji: "kurashite", english_meaning: "living (te-form of kurasu)", mongolian_meaning: "амьдарч", example_sentence: "きょうも くらして いる……。", example_sentence_reading: "Kyou mo kurashite iru...", jlpt_level: "N3", part_of_speech: "verb" },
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
const xlsxPath = path.join(__dirname, "bella-reading-umi-5-6-7-dictionary.xlsx");
XLSX.writeFile(wb, xlsxPath);
console.log(`Wrote ${xlsxPath} (${rows.length} words)`);

// 2. Insert lessons and dictionary words into MongoDB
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

for (const lesson of LESSONS) {
  const sentences = lesson.rawText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((text) => ({
      text,
      words: tokenizeLine(text).map((surface) => ({ surface })),
    }));

  const doc = await BellaReading.findOneAndUpdate(
    { title: lesson.title },
    {
      $set: {
        title: lesson.title,
        titleJapanese: lesson.titleJapanese,
        level: lesson.level,
        description: lesson.description,
        rawText: lesson.rawText,
        sentences,
        questions: lesson.questions,
        order: lesson.order,
        isPublished: true,
      },
      $unset: { coverImageUrl: "" },
    },
    { upsert: true, returnDocument: "after" }
  );
  console.log(`Upserted BellaReading: ${doc.title} (${doc._id})`);
}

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
