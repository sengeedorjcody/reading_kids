/**
 * Local Hepburn Kana (Hiragana + Katakana) → Romaji converter.
 * Works 100% offline in 0ms with zero external API calls.
 */

const DIGRAPHS: Record<string, string> = {
  きゃ: "kya", きゅ: "kyu", きょ: "kyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho",
  にゃ: "nya", にゅ: "nyu", にょ: "nyo",
  ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo",
  りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  じゃ: "ja",  じゅ: "ju",  じょ: "jo",
  ぢゃ: "ja",  ぢゅ: "ju",  ぢょ: "jo",
  びゃ: "bya", びゅ: "byu", びょ: "byo",
  ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
  // Katakana loanword combinations (after katakana → hiragana normalization)
  ふぁ: "fa",  ふぃ: "fi",  ふぇ: "fe",  ふぉ: "fo",
  てぃ: "ti",  でぃ: "di",  とぅ: "tu",  どぅ: "du",
  うぃ: "wi",  うぇ: "we",  うぉ: "wo",
  しぇ: "she", じぇ: "je",  ちぇ: "che",
  つぁ: "tsa", つぃ: "tsi", つぇ: "tse", つぉ: "tso",
  ゔぁ: "va",  ゔぃ: "vi",  ゔぇ: "ve",  ゔぉ: "vo",
};

const MONOGRAPHS: Record<string, string> = {
  あ: "a",  い: "i",  う: "u",  え: "e",  お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi",す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi",つ: "tsu",て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", ゐ: "wi", ゑ: "we", を: "o",  ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
  ゔ: "vu",
  ぁ: "a",  ぃ: "i",  ぅ: "u",  ぇ: "e",  ぉ: "o",
  ゃ: "ya", ゅ: "yu", ょ: "yo",
  "、": ", ", "。": ".", "！": "!", "？": "?", "「": '"', "」": '"',
  "（": "(", "）": ")", "　": " ",
};

/** Normalize Katakana (ァ–ヶ) to Hiragana so one table handles both scripts. */
function katakanaToHiragana(str: string): string {
  let out = "";
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code >= 0x30a1 && code <= 0x30f6) {
      out += String.fromCharCode(code - 0x60);
    } else {
      out += str[i];
    }
  }
  return out;
}

export function hasKanji(str: string): boolean {
  return /[\u4e00-\u9faf]/.test(str);
}

export function kanaToRomaji(input: string): string {
  const s = katakanaToHiragana(input);
  let out = "";
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    // Sokuon (small tsu っ) doubles the following consonant
    if (ch === "っ" && i + 1 < s.length) {
      const nextTwo = s.slice(i + 1, i + 3);
      const nextRomaji = DIGRAPHS[nextTwo] ?? MONOGRAPHS[s[i + 1]];
      if (nextRomaji && /^[a-z]/.test(nextRomaji)) {
        out += nextRomaji.startsWith("ch") ? "t" : nextRomaji[0];
        i += 1;
        continue;
      }
    }

    // Prolonged sound mark (ー) repeats previous vowel
    if (ch === "ー") {
      const last = out[out.length - 1];
      if (last && "aeiou".includes(last)) {
        out += last;
      }
      i += 1;
      continue;
    }

    const two = s.slice(i, i + 2);
    if (DIGRAPHS[two]) {
      out += DIGRAPHS[two];
      i += 2;
      continue;
    }

    if (MONOGRAPHS[ch] !== undefined) {
      out += MONOGRAPHS[ch];
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out.replace(/\s+/g, " ").trim();
}
