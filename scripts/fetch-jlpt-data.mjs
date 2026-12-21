#!/usr/bin/env node
/**
 * Fetches & builds authentic JLPT N5 and N4 mock test datasets + MP3 listening audio.
 *
 * Sources:
 *  - N5 papers (Moji, Goi, Bunpou, Dokkai) & Listening (50 items + MP3s):
 *      https://github.com/gauravhq/JLPTSuccess (MIT / original content)
 *  - N4 Vocabulary & Grammar (630 words + 98 grammar patterns with Tatoeba sentences):
 *      https://github.com/evanclan/OpenJLPT (Open dataset)
 *  - N4 Dokkai (20 authentic passages / 40 Qs) & Choukai (24 dialogues + synthesized multi-speaker MP3s):
 *      scripts/jlpt-n4-curated.mjs
 *
 * Output:
 *  - public/jlpt/data/n5.json
 *  - public/jlpt/data/n4.json
 *  - public/jlpt/audio/n5/n5.listen.XXX.mp3
 *  - public/jlpt/audio/n4/n4.choukai.XXX.mp3
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import os from "node:os";
import { N4_DOKKAI_PASSAGES, N4_CHOUKAI_ITEMS } from "./jlpt-n4-curated.mjs";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "public", "jlpt", "data");
const AUDIO_N5_DIR = path.join(ROOT, "public", "jlpt", "audio", "n5");
const AUDIO_N4_DIR = path.join(ROOT, "public", "jlpt", "audio", "n4");

const JLPT_SUCCESS_RAW = "https://raw.githubusercontent.com/gauravhq/JLPTSuccess/master";
const OPEN_JLPT_RAW = "https://raw.githubusercontent.com/evanclan/OpenJLPT/main";

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(AUDIO_N5_DIR, { recursive: true });
fs.mkdirSync(AUDIO_N4_DIR, { recursive: true });

// Deterministic PRNG so re-runs produce identical, stable datasets
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWith(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function downloadFile(url, destPath) {
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1000) return false;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  return true;
}

const CATEGORY_MN = {
  moji: "Ханз・Бичиг",
  goi: "Үгийн сан",
  bunpou: "Дүрэм",
  dokkai: "Уншлага",
  choukai: "Сонсгол",
};

const CATEGORY_EN = {
  moji: "Moji",
  goi: "Goi",
  bunpou: "Bunpou",
  dokkai: "Dokkai",
  choukai: "Choukai",
};

// ============================================================
// 1. BUILD N5 DATASET FROM JLPTSuccess
// ============================================================
async function buildN5() {
  console.log("\n=== Building JLPT N5 dataset from JLPTSuccess ===");
  const questions = [];
  const papers = [];

  const writtenCats = [
    { cat: "moji", duration: 10 },
    { cat: "goi", duration: 10 },
    { cat: "bunpou", duration: 12 },
    { cat: "dokkai", duration: 18 },
  ];

  for (const { cat, duration } of writtenCats) {
    for (let num = 1; num <= 7; num++) {
      const url = `${JLPT_SUCCESS_RAW}/N5/data/papers/${cat}/paper-${num}.json`;
      const raw = await fetchJson(url);

      // Build passage lookup map for dokkai
      const passageByQid = new Map();
      if (Array.isArray(raw.passages)) {
        for (const p of raw.passages) {
          if (Array.isArray(p.question_ids)) {
            for (const qid of p.question_ids) {
              passageByQid.set(qid, { text: p.text, label: p.label });
            }
          }
        }
      }

      const paperQids = [];
      for (const q of raw.questions || []) {
        const id = `n5.${q.id}`;
        const passage = passageByQid.get(q.id);
        questions.push({
          id,
          level: "N5",
          category: cat,
          mondai: q.mondai ?? undefined,
          stemHtml: q.stem_html || q.stem || "",
          passageText: passage?.text ?? q.passage_text ?? undefined,
          passageLabel: passage?.label ?? q.passage_label ?? undefined,
          choices: q.choices || [],
          correctIndex: typeof q.correctIndex === "number" ? q.correctIndex : 0,
          explanation: q.rationale || undefined,
        });
        paperQids.push(id);
      }

      papers.push({
        id: `n5-${cat}-${num}`,
        level: "N5",
        category: cat,
        paperNumber: num,
        name: `N5 ${CATEGORY_EN[cat]} Test ${num}`,
        nameMn: `N5 ${CATEGORY_MN[cat]} — Тест ${num}`,
        expectedDurationMin: duration,
        questionIds: paperQids,
      });
    }
    console.log(`  ✓ N5 ${cat}: 7 papers loaded`);
  }

  // N5 Listening (50 items + MP3 download)
  const listeningRaw = await fetchJson(`${JLPT_SUCCESS_RAW}/N5/data/listening.json`);
  const listenItems = listeningRaw.items || [];
  let downloaded = 0;

  // Download MP3s in parallel batches of 8
  for (let i = 0; i < listenItems.length; i += 8) {
    const batch = listenItems.slice(i, i + 8);
    await Promise.all(
      batch.map(async (item) => {
        const mp3Name = `${item.id}.mp3`;
        const dest = path.join(AUDIO_N5_DIR, mp3Name);
        const url = `${JLPT_SUCCESS_RAW}/N5/${item.audio}`;
        const didDownload = await downloadFile(url, dest);
        if (didDownload) downloaded++;
      })
    );
  }
  console.log(`  ✓ N5 listening audio: ${listenItems.length} tracks ready (${downloaded} newly downloaded)`);

  // Group 50 listening items into 5 papers of 10 questions each
  const listeningQids = [];
  for (const item of listenItems) {
    const id = item.id; // e.g. n5.listen.001
    const correctIndex = Math.max(0, (item.choices || []).indexOf(item.correctAnswer));
    questions.push({
      id,
      level: "N5",
      category: "choukai",
      mondai: item.mondai ?? 1,
      subType: item.format_type || undefined,
      titleJa: item.title_ja || undefined,
      stemHtml: item.prompt_ja || "",
      audioUrl: `/jlpt/audio/n5/${item.id}.mp3`,
      scriptJa: item.script_ja || undefined,
      choices: item.choices || [],
      correctIndex,
      explanation: item.explanation_en || undefined,
    });
    listeningQids.push(id);
  }

  for (let p = 0; p < 5; p++) {
    const slice = listeningQids.slice(p * 10, (p + 1) * 10);
    if (slice.length === 0) continue;
    papers.push({
      id: `n5-choukai-${p + 1}`,
      level: "N5",
      category: "choukai",
      paperNumber: p + 1,
      name: `N5 Listening Test ${p + 1}`,
      nameMn: `N5 Сонсгол — Тест ${p + 1}`,
      expectedDurationMin: 12,
      questionIds: slice,
    });
  }

  const counts = { moji: 0, goi: 0, bunpou: 0, dokkai: 0, choukai: 0, total: questions.length };
  for (const q of questions) counts[q.category]++;

  const dataset = {
    level: "N5",
    generatedAt: new Date().toISOString(),
    sources: ["gauravhq/JLPTSuccess (MIT / Original JLPT N5 Content)"],
    counts,
    papers,
    questions,
  };

  fs.writeFileSync(path.join(DATA_DIR, "n5.json"), JSON.stringify(dataset));
  console.log(`  ✅ Saved public/jlpt/data/n5.json (${counts.total} questions, ${papers.length} papers)`);
}

// ============================================================
// 2. SYNTHESIZE MULTI-SPEAKER MP3 FOR N4 CHOUKAI
// ============================================================
function synthesizeDialogueMp3(turns, destMp3) {
  if (fs.existsSync(destMp3) && fs.statSync(destMp3).size > 2000) return false;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "jlpt-n4-"));
  try {
    const voiceMap = {
      N: { voice: "O-Ren", rate: "165" },
      F: { voice: "Kyoko", rate: "165" },
      M: { voice: "Reed (Japanese (Japan))", rate: "165" },
    };

    const concatList = [];
    // Generate 0.45s silence wav for natural pause between turns
    const silenceWav = path.join(tmpDir, "silence.wav");
    execFileSync("ffmpeg", [
      "-y", "-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono", "-t", "0.45", silenceWav,
    ], { stdio: "ignore" });

    for (let i = 0; i < turns.length; i++) {
      const turn = turns[i];
      const cfg = voiceMap[turn.speaker] || voiceMap.N;
      const aiff = path.join(tmpDir, `t${i}.aiff`);
      const wav = path.join(tmpDir, `t${i}.wav`);

      execFileSync("say", ["-v", cfg.voice, "-r", cfg.rate, "-o", aiff, turn.text], {
        stdio: "ignore",
      });
      execFileSync("ffmpeg", [
        "-y", "-i", aiff, "-ar", "22050", "-ac", "1", wav,
      ], { stdio: "ignore" });

      concatList.push(`file '${wav}'`);
      if (i < turns.length - 1) concatList.push(`file '${silenceWav}'`);
    }

    const listFile = path.join(tmpDir, "list.txt");
    fs.writeFileSync(listFile, concatList.join("\n"));

    execFileSync("ffmpeg", [
      "-y", "-f", "concat", "-safe", "0", "-i", listFile,
      "-codec:a", "libmp3lame", "-b:a", "64k", destMp3,
    ], { stdio: "ignore" });

    return true;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// ============================================================
// 3. BUILD N4 DATASET FROM OpenJLPT + CURATED DOKKAI/CHOUKAI
// ============================================================
const HAS_KANJI = /[\u4e00-\u9faf]/;

function buildReadingDistractors(target, pool, rng) {
  // Prefer readings of similar length
  const sameLen = pool.filter(
    (w) => w.reading !== target.reading && Math.abs(w.reading.length - target.reading.length) <= 1
  );
  const candidates = sameLen.length >= 10 ? sameLen : pool.filter((w) => w.reading !== target.reading);
  const picked = [];
  const seen = new Set([target.reading]);
  for (const w of shuffleWith(candidates, rng)) {
    if (!seen.has(w.reading)) {
      seen.add(w.reading);
      picked.push(w.reading);
      if (picked.length === 3) break;
    }
  }
  return picked;
}

function buildKanjiDistractors(target, pool, rng) {
  const kanjiPool = pool.filter(
    (w) => HAS_KANJI.test(w.word) && w.word !== target.word && Math.abs(w.word.length - target.word.length) <= 1
  );
  const picked = [];
  const seen = new Set([target.word]);
  for (const w of shuffleWith(kanjiPool, rng)) {
    if (!seen.has(w.word)) {
      seen.add(w.word);
      picked.push(w.word);
      if (picked.length === 3) break;
    }
  }
  return picked;
}

function buildPosDistractors(target, pool, rng) {
  const targetPos = new Set(target.pos || []);
  const samePos = pool.filter(
    (w) => w.word !== target.word && (w.pos || []).some((p) => targetPos.has(p))
  );
  const candidates = samePos.length >= 8 ? samePos : pool.filter((w) => w.word !== target.word);
  const picked = [];
  const seen = new Set([target.word]);
  for (const w of shuffleWith(candidates, rng)) {
    if (!seen.has(w.word)) {
      seen.add(w.word);
      picked.push(w.word);
      if (picked.length === 3) break;
    }
  }
  return picked;
}

function extractGrammarTarget(pattern, sentence) {
  // Split slash variants like "あげる / くれる / もらう" or clean parenthetical notes
  const rawVariants = pattern
    .split(/[/／、]/)
    .map((s) => s.replace(/[〜～~（）()]/g, "").trim())
    .filter((s) => s.length >= 2);

  for (const v of rawVariants) {
    const idx = sentence.indexOf(v);
    if (idx !== -1) return v;
  }
  // Try stripping trailing る/う/い for conjugated verbs/adjectives
  for (const v of rawVariants) {
    if (v.length >= 3) {
      const stem = v.slice(0, -1);
      if (sentence.includes(stem)) return stem;
    }
  }
  return null;
}

async function buildN4() {
  console.log("\n=== Building JLPT N4 dataset from OpenJLPT + Curated Dokkai/Choukai ===");
  const rng = mulberry32(20260404);
  const vocab = await fetchJson(`${OPEN_JLPT_RAW}/data/json/vocab/n4.json`);
  const grammar = await fetchJson(`${OPEN_JLPT_RAW}/data/json/grammar/n4.json`);

  const questions = [];
  const papers = [];

  // --- A. N4 MOJI (Kanji Reading & Orthography): 7 papers × 15 Qs = 105 Qs ---
  const kanjiVocabWithEx = vocab.filter(
    (w) =>
      HAS_KANJI.test(w.word) &&
      w.reading &&
      w.word !== w.reading &&
      Array.isArray(w.examples) &&
      w.examples.some((ex) => ex.ja && ex.ja.includes(w.word) && ex.ja.length <= 48)
  );
  const shuffledMoji = shuffleWith(kanjiVocabWithEx, rng);

  const mojiQs = [];
  for (const w of shuffledMoji) {
    if (mojiQs.length >= 105) break;
    const ex = w.examples.find((e) => e.ja && e.ja.includes(w.word) && e.ja.length <= 48);
    if (!ex) continue;

    // Alternate Mondai 1 (Kanji -> Reading, ~60%) and Mondai 2 (Reading -> Kanji, ~40%)
    const isReadingQ = mojiQs.length % 5 < 3;
    if (isReadingQ) {
      const distractors = buildReadingDistractors(w, kanjiVocabWithEx, rng);
      if (distractors.length < 3) continue;
      const choices = shuffleWith([w.reading, ...distractors], rng);
      const stemHtml = ex.ja.replace(w.word, `<u>${w.word}</u>`);
      mojiQs.push({
        id: `n4.moji.${String(mojiQs.length + 1).padStart(3, "0")}`,
        level: "N4",
        category: "moji",
        mondai: 1,
        stemHtml,
        choices,
        correctIndex: choices.indexOf(w.reading),
        explanation: `${w.word}（${w.reading}）: ${(w.meanings || []).slice(0, 3).join(", ")}. 「${ex.en || ""}」`,
      });
    } else {
      const distractors = buildKanjiDistractors(w, kanjiVocabWithEx, rng);
      if (distractors.length < 3) continue;
      const choices = shuffleWith([w.word, ...distractors], rng);
      const stemHtml = ex.ja.replace(w.word, `<u>${w.reading}</u>`);
      mojiQs.push({
        id: `n4.moji.${String(mojiQs.length + 1).padStart(3, "0")}`,
        level: "N4",
        category: "moji",
        mondai: 2,
        stemHtml,
        choices,
        correctIndex: choices.indexOf(w.word),
        explanation: `${w.reading} → ${w.word}: ${(w.meanings || []).slice(0, 3).join(", ")}. 「${ex.en || ""}」`,
      });
    }
  }

  for (let p = 0; p < 7; p++) {
    const slice = mojiQs.slice(p * 15, (p + 1) * 15);
    if (slice.length === 0) continue;
    questions.push(...slice);
    papers.push({
      id: `n4-moji-${p + 1}`,
      level: "N4",
      category: "moji",
      paperNumber: p + 1,
      name: `N4 Moji Test ${p + 1}`,
      nameMn: `N4 Ханз・Бичиг — Тест ${p + 1}`,
      expectedDurationMin: 10,
      questionIds: slice.map((q) => q.id),
    });
  }
  console.log(`  ✓ N4 moji: ${mojiQs.length} questions across 7 papers`);

  // --- B. N4 GOI (Vocabulary in context): 7 papers × 15 Qs = 105 Qs ---
  const vocabWithEx = vocab.filter(
    (w) =>
      w.word.length >= 2 &&
      Array.isArray(w.examples) &&
      w.examples.some((ex) => ex.ja && ex.ja.includes(w.word) && ex.ja.length >= 8 && ex.ja.length <= 52)
  );
  const shuffledGoi = shuffleWith(vocabWithEx, rng);

  const goiQs = [];
  for (const w of shuffledGoi) {
    if (goiQs.length >= 105) break;
    const ex = w.examples.find((e) => e.ja && e.ja.includes(w.word) && e.ja.length >= 8 && e.ja.length <= 52);
    if (!ex) continue;
    const distractors = buildPosDistractors(w, vocabWithEx, rng);
    if (distractors.length < 3) continue;
    const choices = shuffleWith([w.word, ...distractors], rng);
    const stemHtml = ex.ja.replace(w.word, "（　　）");
    goiQs.push({
      id: `n4.goi.${String(goiQs.length + 1).padStart(3, "0")}`,
      level: "N4",
      category: "goi",
      mondai: 3,
      stemHtml,
      choices,
      correctIndex: choices.indexOf(w.word),
      explanation: `${w.word}（${w.reading}）= ${(w.meanings || []).slice(0, 3).join(", ")}. 「${ex.en || ""}」`,
    });
  }

  for (let p = 0; p < 7; p++) {
    const slice = goiQs.slice(p * 15, (p + 1) * 15);
    if (slice.length === 0) continue;
    questions.push(...slice);
    papers.push({
      id: `n4-goi-${p + 1}`,
      level: "N4",
      category: "goi",
      paperNumber: p + 1,
      name: `N4 Goi Test ${p + 1}`,
      nameMn: `N4 Үгийн сан — Тест ${p + 1}`,
      expectedDurationMin: 12,
      questionIds: slice.map((q) => q.id),
    });
  }
  console.log(`  ✓ N4 goi: ${goiQs.length} questions across 7 papers`);

  // --- C. N4 BUNPOU (Grammar selection): 7 papers × 15 Qs = 105 Qs ---
  const grammarPool = [];
  for (const g of grammar) {
    for (const ex of g.examples || []) {
      if (!ex.ja) continue;
      const target = extractGrammarTarget(g.pattern, ex.ja);
      if (target) {
        grammarPool.push({ g, ex, target });
      }
    }
  }

  const allTargets = [...new Set(grammarPool.map((x) => x.target))];
  const shuffledGram = shuffleWith(grammarPool, rng);

  const bunpouQs = [];
  const usedSentences = new Set();
  for (const item of shuffledGram) {
    if (bunpouQs.length >= 105) break;
    if (usedSentences.has(item.ex.ja)) continue;
    usedSentences.add(item.ex.ja);

    const distractors = shuffleWith(
      allTargets.filter((t) => t !== item.target && !item.ex.ja.includes(t)),
      rng
    ).slice(0, 3);
    if (distractors.length < 3) continue;

    const choices = shuffleWith([item.target, ...distractors], rng);
    const stemHtml = item.ex.ja.replace(item.target, "（　　）");
    bunpouQs.push({
      id: `n4.bunpou.${String(bunpouQs.length + 1).padStart(3, "0")}`,
      level: "N4",
      category: "bunpou",
      mondai: 1,
      stemHtml,
      choices,
      correctIndex: choices.indexOf(item.target),
      explanation: `【${item.g.pattern}】${item.g.meaning}. (${item.g.formation}) 「${item.ex.en || ""}」`,
    });
  }

  for (let p = 0; p < 7; p++) {
    const slice = bunpouQs.slice(p * 15, (p + 1) * 15);
    if (slice.length === 0) continue;
    questions.push(...slice);
    papers.push({
      id: `n4-bunpou-${p + 1}`,
      level: "N4",
      category: "bunpou",
      paperNumber: p + 1,
      name: `N4 Bunpou Test ${p + 1}`,
      nameMn: `N4 Дүрэм — Тест ${p + 1}`,
      expectedDurationMin: 12,
      questionIds: slice.map((q) => q.id),
    });
  }
  console.log(`  ✓ N4 bunpou: ${bunpouQs.length} questions across 7 papers`);

  // --- D. N4 DOKKAI (Curated authentic passages): 4 papers = 40 Qs ---
  const dokkaiByPaper = new Map();
  let dokIdx = 0;
  for (const p of N4_DOKKAI_PASSAGES) {
    if (!dokkaiByPaper.has(p.paper)) dokkaiByPaper.set(p.paper, []);
    for (const q of p.questions) {
      dokIdx++;
      const id = `n4.dokkai.${String(dokIdx).padStart(3, "0")}`;
      const qObj = {
        id,
        level: "N4",
        category: "dokkai",
        mondai: p.mondai,
        stemHtml: q.stemHtml,
        passageText: p.text,
        passageLabel: p.label,
        choices: q.choices,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
      questions.push(qObj);
      dokkaiByPaper.get(p.paper).push(id);
    }
  }
  for (const [paperNum, qids] of [...dokkaiByPaper.entries()].sort((a, b) => a[0] - b[0])) {
    papers.push({
      id: `n4-dokkai-${paperNum}`,
      level: "N4",
      category: "dokkai",
      paperNumber: paperNum,
      name: `N4 Dokkai Test ${paperNum}`,
      nameMn: `N4 Уншлага — Тест ${paperNum}`,
      expectedDurationMin: 18,
      questionIds: qids,
    });
  }
  console.log(`  ✓ N4 dokkai: ${dokIdx} questions across ${dokkaiByPaper.size} papers`);

  // --- E. N4 CHOUKAI (Curated dialogues + Multi-speaker MP3 synthesis): 3 papers = 24 Qs ---
  const choukaiByPaper = new Map();
  let synthCount = 0;
  for (const item of N4_CHOUKAI_ITEMS) {
    const mp3Name = `${item.id}.mp3`;
    const dest = path.join(AUDIO_N4_DIR, mp3Name);
    const created = synthesizeDialogueMp3(item.turns, dest);
    if (created) synthCount++;

    const scriptJa = item.turns
      .map((t) => {
        if (t.speaker === "F") return `女：${t.text}`;
        if (t.speaker === "M") return `男：${t.text}`;
        return t.text;
      })
      .join("\n");

    const qObj = {
      id: item.id,
      level: "N4",
      category: "choukai",
      mondai: item.mondai,
      subType: item.subType,
      titleJa: item.titleJa,
      stemHtml: item.promptJa,
      audioUrl: `/jlpt/audio/n4/${mp3Name}`,
      scriptJa,
      choices: item.choices,
      correctIndex: item.correctIndex,
      explanation: item.explanation,
    };
    questions.push(qObj);
    if (!choukaiByPaper.has(item.paper)) choukaiByPaper.set(item.paper, []);
    choukaiByPaper.get(item.paper).push(item.id);
  }
  for (const [paperNum, qids] of [...choukaiByPaper.entries()].sort((a, b) => a[0] - b[0])) {
    papers.push({
      id: `n4-choukai-${paperNum}`,
      level: "N4",
      category: "choukai",
      paperNumber: paperNum,
      name: `N4 Listening Test ${paperNum}`,
      nameMn: `N4 Сонсгол — Тест ${paperNum}`,
      expectedDurationMin: 12,
      questionIds: qids,
    });
  }
  console.log(`  ✓ N4 choukai: ${N4_CHOUKAI_ITEMS.length} dialogues & MP3s (${synthCount} newly synthesized)`);

  const counts = { moji: 0, goi: 0, bunpou: 0, dokkai: 0, choukai: 0, total: questions.length };
  for (const q of questions) counts[q.category]++;

  const dataset = {
    level: "N4",
    generatedAt: new Date().toISOString(),
    sources: [
      "evanclan/OpenJLPT (N4 Vocabulary & Grammar + Tatoeba sentences)",
      "Curated JLPT N4 Reading Passages & Multi-Speaker Listening Audio",
    ],
    counts,
    papers,
    questions,
  };

  fs.writeFileSync(path.join(DATA_DIR, "n4.json"), JSON.stringify(dataset));
  console.log(`  ✅ Saved public/jlpt/data/n4.json (${counts.total} questions, ${papers.length} papers)`);
}

async function main() {
  await buildN5();
  await buildN4();
  console.log("\n🎉 All JLPT N5 & N4 datasets and listening audio files are ready!");
}

main().catch((err) => {
  console.error("Failed:", err);
  process.exit(1);
});
