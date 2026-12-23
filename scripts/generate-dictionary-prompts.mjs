#!/usr/bin/env node
/**
 * Generates Google Flow batch prompt files in `prompts/batch-01.txt`, `prompts/batch-02.txt`, ...
 * for every DictionaryWord in MongoDB that does not yet have `example_image_url`.
 *
 * Format follows the Google Flow batch queue template (Nano Banana Pro, 1:1 square,
 * colorful 2D children's picture-book cartoon, slightly funny & kid-friendly).
 *
 * Usage:
 *   node --env-file=.env.local scripts/generate-dictionary-prompts.mjs
 *   node --env-file=.env.local scripts/generate-dictionary-prompts.mjs --batch-size 15
 *   node --env-file=.env.local scripts/generate-dictionary-prompts.mjs --limit 40
 *
 * Flags:
 *   --batch-size <N>     Cards per batch file (default: 20)
 *   --limit <N>          Max missing words to include (default: all)
 *   --project <name>     Google Flow project name (default: "Reading Kids Dictionary")
 *   --download-dir <dir> Chrome auto-download path shown in instructions
 *   --out <dir>          Output folder (default: ./prompts)
 */

import mongoose from "mongoose";
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const rootDir = resolve(__dirname, "..");

const args = process.argv.slice(2);
function getFlag(flag, fallback) {
  const idx = args.indexOf(flag);
  if (idx >= 0 && idx + 1 < args.length) return args[idx + 1];
  return fallback;
}

const batchSize = Math.max(1, parseInt(getFlag("--batch-size", "20"), 10) || 20);
const limitArg = getFlag("--limit", "");
const maxWords = limitArg ? Math.max(1, parseInt(limitArg, 10)) : Infinity;
const projectName = getFlag("--project", "Reading Kids Dictionary");
const downloadDir = getFlag("--download-dir", join(rootDir, "geminiImages"));
const outDir = resolve(getFlag("--out", join(rootDir, "prompts")));

const { MONGODB_URI } = process.env;
if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI (run with: node --env-file=.env.local scripts/generate-dictionary-prompts.mjs)");
  process.exit(1);
}

const STYLE_SUFFIX =
  "Colorful 2D children's picture-book cartoon illustration, expressive funny characters, vibrant warm colors, bold clean ink outlines, soft watercolor-gouache shading, whimsical storybook charm, 3:4 vertical portrait composition, high resolution.";

const NEGATIVE_PROMPT =
  "no text, no letters, no Japanese characters, no kanji, no hiragana, no katakana, no numbers, no captions, no speech bubbles with words, no watermark, no signature, no scary elements, no photorealism, no 3D CGI, no blurry details.";

const MASCOTS = [
  "a chubby clumsy brown bear cub wearing a tiny red scarf",
  "a cheeky smiling Shiba Inu puppy with oversized expressive eyes",
  "a round orange tabby kitten with tiny paws and big curious eyes",
  "a bouncy little green frog wearing a comically small yellow hat",
  "a fluffy white bunny with floppy ears and goofy buck teeth",
  "a plump little yellow duckling with ruffled head feathers",
  "a cheerful baby panda with rosy cheeks and a silly grin",
  "a playful baby red fox with a huge fluffy tail",
];

const SIDEKICKS = [
  "a tiny surprised sparrow",
  "a giggling little ladybug",
  "a wide-eyed baby chick",
  "a tiny mouse holding a mini acorn",
  "a cheerful smiling butterfly",
  "a tiny turtle wearing a leaf hat",
];

function hashString(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function cleanMeaning(word) {
  const raw = (word.english_meaning || word.mongolian_meaning || word.japanese_word || "").trim();
  return raw.replace(/\s*\([^)]*\)/g, "").replace(/\s*;\s*/g, " / ").trim() || word.japanese_word;
}

function buildKidFunnyPrompt(word) {
  const id = String(word._id);
  const h = hashString(`${id}:${word.japanese_word}`);
  const mascot = MASCOTS[h % MASCOTS.length];
  const sidekick = SIDEKICKS[(h >>> 4) % SIDEKICKS.length];
  const meaning = cleanMeaning(word);
  const pos = (word.part_of_speech || "").toLowerCase();

  let scene;
  if (pos.includes("verb")) {
    const action = meaning.replace(/^(to\s+|trying\s+to\s+)/i, "");
    scene = `A funny storybook scene showing "${meaning}": ${mascot} enthusiastically trying to ${action} in a comically exaggerated way, stumbling slightly with a silly surprised grin, while ${sidekick} watches and giggles nearby in a bright sunny cartoon setting.`;
  } else if (pos.includes("adj")) {
    scene = `A humorous visual gag illustrating "${meaning}": ${mascot} reacting with a hilariously exaggerated cartoon face to show "${meaning}", with playful visual props around it and ${sidekick} peeking out in amusement against a cozy pastel storybook backdrop.`;
  } else if (pos.includes("expr") || pos.includes("greet") || pos.includes("interj")) {
    scene = `A heartwarming and funny picture-book moment representing "${meaning}": ${mascot} and ${sidekick} acting out "${meaning}" together with oversized cheerful gestures, funny expressive faces, sparkles and motion lines in a sunny neighborhood park.`;
  } else if (pos.includes("adv") || pos.includes("particle") || pos.includes("pronoun")) {
    scene = `A playful cartoon pantomime showing "${meaning}": ${mascot} dramatically demonstrating the idea of "${meaning}" with goofy body language and comic motion swirls, while ${sidekick} points along in a colorful storybook meadow.`;
  } else if (pos.includes("number") || pos.includes("counter")) {
    scene = `A whimsical counting illustration for "${meaning}": ${mascot} trying to balance and juggle cute smiling apples and stars representing "${meaning}", with one wobbling on top of its head while ${sidekick} cheers from the ground.`;
  } else {
    scene = `A funny kid-friendly storybook scene clearly featuring "${meaning}" as the big star in the center: ${mascot} interacting playfully with "${meaning}" in a slightly goofy, comical way (like peeking over it or balancing it awkwardly), with ${sidekick} reacting happily beside them in a bright cheerful setting.`;
  }

  return `${scene} ${STYLE_SUFFIX}`;
}

function buildBatchText(words, batchNumber) {
  const batchStr = String(batchNumber).padStart(2, "0");
  const count = words.length;

  const downloadOrderLines = words.map((w, idx) => {
    const cardNo = String(idx + 1).padStart(2, "0");
    const dlName = `dict-${w._id}`;
    const label = [w.japanese_word, w.english_meaning].filter(Boolean).join(" — ");
    return `${idx + 1}. card ${cardNo} -> ${dlName} (${label})`;
  });

  const cards = words.map((w, idx) => {
    const cardNo = String(idx + 1).padStart(2, "0");
    const dlName = `dict-${w._id}`;
    const meta = [
      w.japanese_word,
      w.hiragana && w.hiragana !== w.japanese_word ? `(${w.hiragana})` : null,
      w.english_meaning ? `— ${w.english_meaning}` : null,
      w.mongolian_meaning ? `/ ${w.mongolian_meaning}` : null,
    ]
      .filter(Boolean)
      .join(" ");

    return [
      `=== CARD ${idx + 1}/${count} · id ${cardNo} (${w._id}) ===`,
      `DOWNLOAD NAME: ${dlName}`,
      `WORD: ${meta}`,
      `REFERENCES: none`,
      `PROMPT:`,
      buildKidFunnyPrompt(w),
      `NEGATIVE: ${NEGATIVE_PROMPT}`,
    ].join("\n");
  });

  return (
    [
      `BATCH ${batchStr} of my dictionary image generation queue.`,
      ``,
      `You are operating Google Flow (flow.google.com) in my browser to generate colorful 2D children's`,
      `picture-book cartoon IMAGES for my kids Japanese dictionary and download them.`,
      `Submit up to 20 prompts IN PARALLEL (generate 20 images simultaneously in Flow's queue) instead of`,
      `waiting one by one, then inspect and download each approved image with its exact DOWNLOAD NAME.`,
      ``,
      `SETUP (once)`,
      `1. Open my Flow project "${projectName}" (create it only if it does not exist). Do not delete or rename`,
      `   any existing project or media.`,
      `2. Choose image generation, model "Nano Banana Pro", aspect ratio 3:4, 1 output per prompt.`,
      `3. No reference images are needed for these cards.`,
      ``,
      `PARALLEL GENERATION (20 AT ONCE)`,
      `a. Queue / submit up to 20 cards in parallel back-to-back (paste each card's PROMPT exactly as written —`,
      `   do not rewrite, shorten or "enhance" it, and ensure no reference images are attached).`,
      `b. Once the 20 parallel generations finish, inspect each generated image: bright colorful 2D picture-book`,
      `   cartoon style, cute and funny for kids, clearly illustrates the word, NO text, NO letters, NO Japanese`,
      `   characters, NO captions, NO speech bubbles with words, NO watermarks.`,
      `c. If any card clearly fails (e.g. readable text/letters appear or wrong subject), regenerate only the`,
      `   failed cards (at most 2 more attempts). If it still fails, mark the card FAILED, download nothing for`,
      `   it and continue.`,
      `d. Do not wait for my approval between cards.`,
      ``,
      `DOWNLOADING`,
      `- I authorise you to download the approved generated images of these cards. Chrome saves them automatically to`,
      `  ${downloadDir}`,
      `  (already configured, without a save dialog). Do not change any browser settings and do not move the files.`,
      `- ALWAYS save/rename each downloaded image with the card's exact DOWNLOAD NAME (e.g. dict-<wordId>) whenever`,
      `  Flow lets you set or rename the media title / filename before downloading, so our upload script can match`,
      `  every image to the exact dictionary word automatically even when generated in parallel.`,
      `- Download exactly ONE file per approved card (never download a rejected attempt or anything else).`,
      `  Download them in DOWNLOAD ORDER as an extra backup in case Flow ignores custom filenames.`,
      `- Choose the highest download size that costs no extra credits.`,
      ``,
      `STOP AND ASK ME if a paywall, quota or credit-purchase dialog appears, if a download does not start, or if`,
      `the interface differs so much that you would have to guess.`,
      ``,
      `WHEN THE BATCH IS FINISHED (every card is OK or FAILED), or if you have to stop early, tell me straight away.`,
      `Do not start another batch. Report a table: card | DOWNLOAD NAME | downloaded file name (if visible) |`,
      `OK / FAILED / NOT DONE. Then END your message with exactly this block, filled in, so I can copy it:`,
      ``,
      `BATCH ${batchStr} DONE`,
      `downloaded: <number of files actually downloaded> of ${count}`,
      `failed or not done: <card ids separated by commas, or none>`,
      ``,
      `If you stopped early, write BATCH ${batchStr} STOPPED instead of DONE and give the reason on one more line.`,
      ``,
      `DOWNLOAD ORDER (${count} files)`,
      ...downloadOrderLines,
      ``,
      ...cards.flatMap((c) => [c, ""]),
    ]
      .join("\n")
      .trimEnd() + "\n"
  );
}

async function main() {
  await mongoose.connect(MONGODB_URI);
  const col = mongoose.connection.db.collection("dictionarywords");

  const missingQuery = {
    $or: [
      { example_image_url: { $exists: false } },
      { example_image_url: null },
      { example_image_url: "" },
    ],
  };

  let cursor = col
    .find(missingQuery)
    .sort({ createdAt: -1, _id: 1 })
    .project({
      japanese_word: 1,
      hiragana: 1,
      romaji: 1,
      english_meaning: 1,
      mongolian_meaning: 1,
      part_of_speech: 1,
      jlpt_level: 1,
    });

  if (Number.isFinite(maxWords)) {
    cursor = cursor.limit(maxWords);
  }

  const words = await cursor.toArray();
  await mongoose.disconnect();

  mkdirSync(outDir, { recursive: true });
  // Remove stale batch-*.txt files before writing fresh ones
  for (const f of readdirSync(outDir)) {
    if (/^batch-\d+\.txt$/.test(f)) {
      unlinkSync(join(outDir, f));
    }
  }

  if (words.length === 0) {
    console.log("🎉 All dictionary words already have images!");
    return;
  }

  let batchNo = 0;
  for (let i = 0; i < words.length; i += batchSize) {
    batchNo++;
    const chunk = words.slice(i, i + batchSize);
    const filename = `batch-${String(batchNo).padStart(2, "0")}.txt`;
    writeFileSync(join(outDir, filename), buildBatchText(chunk, batchNo), "utf8");
  }

  console.log(`✅ Generated ${batchNo} batch file(s) in ${outDir} (${words.length} missing words, ${batchSize}/batch)`);
  console.log(`   Example: prompts/batch-01.txt`);
}

main().catch(async (err) => {
  console.error(err);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
