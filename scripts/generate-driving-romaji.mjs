#!/usr/bin/env node
// Generates src/data/driving/romaji.ts containing Japanese-to-Romaji
// transcriptions for all driving test questions, explanations, and hazard tests.
// Uses macOS CFStringTokenizer (ja_JP) via Swift + Hepburn post-processing.

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const drivingDir = join(root, "src/data/driving");

const files = [
  join(root, "src/data/drivingTest.ts"),
  join(drivingDir, "hazard.ts"),
  ...readdirSync(drivingDir)
    .filter((f) => /^item\d+\.ts$/.test(f))
    .sort()
    .map((f) => join(drivingDir, f)),
];

const hasJp = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/;
const hasCyrillic = /[А-Яа-яӨөҮүЁё]/;

// Extract JS/TS string literals while ignoring // line comments.
function extractJpStrings(source) {
  const out = [];
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    // Skip // comments
    if (ch === "/" && source[i + 1] === "/") {
      while (i < n && source[i] !== "\n") i++;
      continue;
    }
    // Skip /* */ comments
    if (ch === "/" && source[i + 1] === "*") {
      i += 2;
      while (i < n && !(source[i] === "*" && source[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    // Double-quoted string literal
    if (ch === '"') {
      let j = i + 1;
      while (j < n && source[j] !== '"') {
        if (source[j] === "\\") j += 2;
        else j++;
      }
      const raw = source.slice(i, j + 1);
      try {
        const val = JSON.parse(raw);
        if (hasJp.test(val) && !hasCyrillic.test(val)) out.push(val);
      } catch {
        // ignore malformed
      }
      i = j + 1;
      continue;
    }
    i++;
  }
  return out;
}

const uniqueSet = new Set();
for (const file of files) {
  for (const s of extractJpStrings(readFileSync(file, "utf8"))) {
    uniqueSet.add(s);
  }
}
const jpList = [...uniqueSet];
console.log(`Extracted ${jpList.length} unique Japanese strings from ${files.length} files.`);

// Pre-replace known driving-law terms that CFStringTokenizer occasionally misreads
// using hiragana so CFStringTokenizer produces the exact intended reading.
const READING_FIXES = [
  ["仮免", "かりめん"],
  ["本免", "ほんめん"],
  ["外免切替", "がいめんきりかえ"],
  ["原動機付", "げんどうきつき"],
  ["二輪車", "にりんしゃ"],
  ["四輪車", "よんりんしゃ"],
  ["二人乗り", "ふたりのり"],
  ["1人", "ひとり"],
  ["2人", "ふたり"],
  ["3人", "さんにん"],
  ["右左折", "うさせつ"],
  ["左端", "ひだりはし"],
  ["右端", "みぎはし"],
  ["道幅", "みちはば"],
  ["上り坂", "のぼりざか"],
  ["下り坂", "くだりざか"],
  ["踏切", "ふみきり"],
  ["路肩", "ろかた"],
  ["路端", "ろたん"],
  ["車検", "しゃけん"],
  ["薄暮時", "はくぼじ"],
  ["空走距離", "くうそうきょり"],
  ["制動距離", "せいどうきょり"],
  ["内輪差", "ないりんさ"],
  ["死角", "しかく"],
  ["徐行", "じょこう"],
  ["駐停車", "ちゅうていしゃ"],
  ["登坂車線", "とうはんしゃせん"],
  ["軌道敷", "きどうしき"],
  ["警音器", "けいおんき"],
  ["前照灯", "ぜんしょうとう"],
  ["行違い", "いきちがい"],
  ["行き違い", "いきちがい"],
  ["追越し", "おいこし"],
  ["追い越し", "おいこし"],
  ["追い抜き", "おいぬき"],
  ["1図", "1ず"],
  ["2図", "2ず"],
  ["3図", "3ず"],
  ["4図", "4ず"],
  ["5図", "5ず"],
  ["6図", "6ず"],
  ["7図", "7ず"],
  ["8図", "8ず"],
  ["9図", "9ず"],
  ["10図", "10ず"],
];

function preFix(s) {
  let out = s;
  for (const [k, v] of READING_FIXES) {
    if (out.includes(k)) out = out.replaceAll(k, v);
  }
  return out;
}

const swiftCode = `
import Foundation

func toRomaji(_ s: String) -> String {
    let cfStr = s as CFString
    let total = CFStringGetLength(cfStr)
    let range = CFRangeMake(0, total)
    let locale = Locale(identifier: "ja_JP") as CFLocale
    let tokenizer = CFStringTokenizerCreate(kCFAllocatorDefault, cfStr, range, kCFStringTokenizerUnitWord, locale)
    var out: [String] = []
    var lastEnd = 0
    while CFStringTokenizerAdvanceToNextToken(tokenizer) != [] {
        let tokRange = CFStringTokenizerGetCurrentTokenRange(tokenizer)
        if tokRange.location > lastEnd {
            let gapRange = CFRangeMake(lastEnd, tokRange.location - lastEnd)
            if let gap = CFStringCreateWithSubstring(kCFAllocatorDefault, cfStr, gapRange) as String? {
                out.append(gap)
            }
        }
        let sub = (CFStringCreateWithSubstring(kCFAllocatorDefault, cfStr, tokRange) as String?) ?? ""
        if sub.allSatisfy({ $0.isASCII }) {
            out.append(sub)
        } else if sub == "は" {
            out.append("wa")
        } else if sub == "を" {
            out.append("o")
        } else if sub == "へ" {
            out.append("e")
        } else if let attr = CFStringTokenizerCopyCurrentTokenAttribute(tokenizer, kCFStringTokenizerAttributeLatinTranscription) as? String, !attr.isEmpty {
            out.append(attr.precomposedStringWithCanonicalMapping)
        } else {
            out.append(sub)
        }
        lastEnd = tokRange.location + tokRange.length
    }
    if lastEnd < total {
        if let tail = CFStringCreateWithSubstring(kCFAllocatorDefault, cfStr, CFRangeMake(lastEnd, total - lastEnd)) as String? {
            out.append(tail)
        }
    }
    return out.joined(separator: " ")
}

let data = FileHandle.standardInput.readDataToEndOfFile()
let inputs = try JSONDecoder().decode([String].self, from: data)
let outputs = inputs.map { toRomaji($0) }
let outData = try JSONEncoder().encode(outputs)
FileHandle.standardOutput.write(outData)
`;

const prepared = jpList.map(preFix);
const rawJson = execFileSync("swift", ["-e", swiftCode], {
  input: JSON.stringify(prepared),
  maxBuffer: 50 * 1024 * 1024,
  encoding: "utf8",
});
const rawRomaji = JSON.parse(rawJson);

function cleanRomaji(s) {
  let r = s
    .replaceAll("、", ",")
    .replaceAll("。", ".")
    .replaceAll("「", "«")
    .replaceAll("」", "»")
    .replaceAll("（", "(")
    .replaceAll("）", ")")
    .replaceAll("・", " · ")
    .replaceAll("〜", "~")
    .replaceAll("　", " ")
    .replaceAll("￫", "→")
    .replaceAll("￮", "○")
    .replace(/\s+/g, " ")
    .trim();

  // Convert sokuon (~tsu) before following consonant into geminate consonant (e.g. "toma~tsu te" -> "tomatte")
  r = r
    .replace(/~tsu\s+ch/g, "tch")
    .replace(/~tsu\s+([bcdfghjklmnpqrstvwxyz])/g, "$1$1")
    .replace(/~tsu/g, "t");

  // Fix spacing around punctuation
  r = r
    .replace(/\s+([,.)?!:])/g, "$1")
    .replace(/([(])\s+/g, "$1")
    .replace(/«\s+/g, '"')
    .replace(/\s+»/g, '"')
    .replace(/«/g, '"')
    .replace(/»/g, '"')
    .replace(/,(")/g, ", $1")
    .replace(/…(")/g, "… $1")
    .replace(/""/g, '" "')
    .replace(/\s+·\s+/g, " · ")
    .replace(/(\d)\s+(km\/h|cm|kg|%)(?![a-zāēīōū])/gi, "$1$2")
    .replace(/(\d)\s+zu\b/g, "$1-zu")
    .replace(/(\d+)\s+mon\b/g, "$1-mon");

  // Capitalize first letter of sentences (after start, ". ", or "① ")
  r = r.replace(/(^|[.?!]\s+|^[①②③]\s+|(?<=[①②③]\s))([a-zāēīōū])/g, (_, prefix, ch) => prefix + ch.toUpperCase());

  return r;
}

const map = {};
let remainingJp = 0;
for (let i = 0; i < jpList.length; i++) {
  const cleaned = cleanRomaji(rawRomaji[i]);
  map[jpList[i]] = cleaned;
  if (hasJp.test(cleaned)) {
    remainingJp++;
    if (remainingJp <= 10) {
      console.warn("Remaining JP chars:", jpList[i], "=>", cleaned);
    }
  }
}

console.log(`Converted ${jpList.length} strings. Remaining JP chars in output: ${remainingJp}`);

const outPath = join(drivingDir, "romaji.ts");
const lines = [
  "// Auto-generated Japanese Romaji lookup for driving test questions & explanations.",
  "// Regenerate with: node scripts/generate-driving-romaji.mjs",
  "",
  "export const ROMAJI: Record<string, string> = " + JSON.stringify(map, null, 2) + ";",
  "",
  "export function toRomaji(ja: string | undefined): string | undefined {",
  "  if (!ja) return undefined;",
  "  return ROMAJI[ja];",
  "}",
  "",
];
writeFileSync(outPath, lines.join("\n"), "utf8");
console.log(`Wrote ${outPath}`);
