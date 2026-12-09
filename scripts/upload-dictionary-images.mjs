#!/usr/bin/env node
/**
 * Uploads generated dictionary illustrations to S3 (`dictionary/<wordId>.<ext>`)
 * and links them to `DictionaryWord.example_image_url` in MongoDB.
 *
 * Usage:
 *   # Match by Google Flow download order using the exported batch .txt file:
 *   node --env-file=.env.local scripts/upload-dictionary-images.mjs \
 *     --batch ~/Downloads/batch-01-dictionary.txt \
 *     --dir ./dictionaryDownloads --dry-run
 *
 *   # Actually upload + link to MongoDB:
 *   node --env-file=.env.local scripts/upload-dictionary-images.mjs \
 *     --batch ~/Downloads/batch-01-dictionary.txt \
 *     --dir ./dictionaryDownloads
 *
 *   # If Flow skipped failed card numbers (e.g. card 3 and 7 failed and were not downloaded):
 *   node --env-file=.env.local scripts/upload-dictionary-images.mjs \
 *     --batch ~/Downloads/batch-01-dictionary.txt \
 *     --dir ./dictionaryDownloads --skip 3,7
 *
 *   # Or match directly by filename containing the 24-char MongoDB ObjectId (e.g. dict-<wordId>.png):
 *   node --env-file=.env.local scripts/upload-dictionary-images.mjs --dir ./dictionaryDownloads
 *
 * Flags:
 *   --dir <path>    Local folder with downloaded images (default: ./dictionaryDownloads)
 *   --batch <path>  Flow batch .txt file (uses DOWNLOAD ORDER to pair files by download time)
 *   --skip <list>   Comma-separated 1-based card numbers that failed in Flow (no file downloaded)
 *   --dry-run       Preview file -> word mapping without uploading to S3 or updating DB
 *   --delete        Delete local image file after verified S3 upload + DB update
 *   --force         Overwrite example_image_url even if the word already has an image
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import mongoose from "mongoose";
import { existsSync, readdirSync, readFileSync, statSync, unlinkSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const rootDir = resolve(__dirname, "..");

const args = process.argv.slice(2);
function getFlagValue(flag) {
  const idx = args.indexOf(flag);
  if (idx >= 0 && idx + 1 < args.length) return args[idx + 1];
  return null;
}

const dryRun = args.includes("--dry-run");
const deleteAfter = args.includes("--delete");
const force = args.includes("--force");
const dirPath = resolve(getFlagValue("--dir") || join(rootDir, "geminiImages"));
const batchPath = getFlagValue("--batch") ? resolve(getFlagValue("--batch")) : null;
const skipRaw = getFlagValue("--skip") || "";
const skippedCards = new Set(
  skipRaw
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => Number.isFinite(n) && n > 0)
);

const {
  MONGODB_URI,
  AWS_REGION,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  S3_BUCKET_NAME,
} = process.env;

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI in env file (use: node --env-file=.env.local ...)");
  process.exit(1);
}

if (!dryRun && (!AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !S3_BUCKET_NAME)) {
  console.error("Missing AWS_REGION / AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY / S3_BUCKET_NAME in env");
  process.exit(1);
}

if (!existsSync(dirPath)) {
  console.error(`Directory not found: ${dirPath}`);
  process.exit(1);
}

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const CONTENT_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

const OBJECT_ID_RE = /(?:^|[^0-9a-fA-F])(?:dict-)?([0-9a-fA-F]{24})(?=[^0-9a-fA-F]|$)/;

function listImages(dir) {
  return readdirSync(dir)
    .filter(
      (f) =>
        IMAGE_EXTS.has(extname(f).toLowerCase()) &&
        !f.startsWith(".") &&
        !/^\d+-\d+\.(jpe?g|png|webp)$/i.test(f) // ignore driving-test images if sharing geminiImages/
    )
    .map((f) => {
      const fullPath = join(dir, f);
      const st = statSync(fullPath);
      const ts = st.birthtimeMs && st.birthtimeMs > 0 ? st.birthtimeMs : st.mtimeMs;
      return { name: f, fullPath, ext: extname(f).toLowerCase(), ts };
    })
    .sort((a, b) => a.ts - b.ts || a.name.localeCompare(b.name));
}

function parseBatchOrder(filePath) {
  const text = readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);
  const entries = [];
  // Matches: "1. card 01 -> dict-69c5314e057bddf00895a46e (word — meaning)"
  const orderRe = /^\s*(\d+)\.\s+card\s+\d+\s+->\s+dict-([0-9a-fA-F]{24})\b/;
  for (const line of lines) {
    const m = line.match(orderRe);
    if (m) {
      entries.push({ cardIndex: Number(m[1]), wordId: m[2] });
    }
  }
  if (entries.length === 0) {
    // Fallback: parse "=== CARD 1/N · id 01 (<24hex>) ==="
    const cardRe = /^===\s*CARD\s+(\d+)\/\d+.*\(([0-9a-fA-F]{24})\)/;
    for (const line of lines) {
      const m = line.match(cardRe);
      if (m) entries.push({ cardIndex: Number(m[1]), wordId: m[2] });
    }
  }
  return entries;
}

async function main() {
  const files = listImages(dirPath);
  if (files.length === 0) {
    console.log(`No image files (.png/.jpg/.jpeg/.webp) found in ${dirPath}`);
    process.exit(0);
  }

  /** @type {Array<{ file: ReturnType<typeof listImages>[number], wordId: string }>} */
  const pairs = [];

  if (batchPath) {
    if (!existsSync(batchPath)) {
      console.error(`Batch file not found: ${batchPath}`);
      process.exit(1);
    }
    const batchEntries = parseBatchOrder(batchPath).filter((e) => !skippedCards.has(e.cardIndex));
    if (batchEntries.length === 0) {
      console.error(`Could not parse any DOWNLOAD ORDER entries from ${batchPath}`);
      process.exit(1);
    }

    // 1. Pair any file whose filename explicitly contains a batch wordId
    const usedFiles = new Set();
    const matchedIds = new Set();
    const batchIdSet = new Set(batchEntries.map((e) => e.wordId));

    for (const f of files) {
      const m = f.name.match(OBJECT_ID_RE);
      if (m && batchIdSet.has(m[1]) && !matchedIds.has(m[1])) {
        pairs.push({ file: f, wordId: m[1] });
        usedFiles.add(f.name);
        matchedIds.add(m[1]);
      }
    }

    // 2. Pair remaining files in chronological download order with remaining batch entries
    const remainingFiles = files.filter((f) => !usedFiles.has(f.name));
    const remainingEntries = batchEntries.filter((e) => !matchedIds.has(e.wordId));

    if (remainingFiles.length !== remainingEntries.length) {
      console.warn(
        `⚠️  Count mismatch: ${remainingFiles.length} remaining image file(s) vs ${remainingEntries.length} remaining batch card(s).`
      );
      console.warn(
        `    If some cards failed in Flow, pass --skip <cardNumbers> (e.g. --skip 3,7) so order stays aligned.`
      );
    }

    const pairCount = Math.min(remainingFiles.length, remainingEntries.length);
    for (let i = 0; i < pairCount; i++) {
      pairs.push({ file: remainingFiles[i], wordId: remainingEntries[i].wordId });
    }
  } else {
    // Filename-only mode
    for (const f of files) {
      const m = f.name.match(OBJECT_ID_RE);
      if (m) {
        pairs.push({ file: f, wordId: m[1] });
      } else {
        console.warn(`Skipping "${f.name}" (no 24-char wordId in filename; pass --batch to match by download order)`);
      }
    }
  }

  if (pairs.length === 0) {
    console.log("No matched files to process.");
    process.exit(0);
  }

  await mongoose.connect(MONGODB_URI);
  const col = mongoose.connection.db.collection("dictionarywords");

  const objectIds = pairs.map((p) => new mongoose.Types.ObjectId(p.wordId));
  const docs = await col
    .find({ _id: { $in: objectIds } })
    .project({ japanese_word: 1, english_meaning: 1, example_image_url: 1 })
    .toArray();
  const docMap = new Map(docs.map((d) => [String(d._id), d]));

  console.log(`\nMatched ${pairs.length} image(s) from ${dirPath}${dryRun ? " [DRY RUN]" : ""}:\n`);

  const s3 = dryRun
    ? null
    : new S3Client({
        region: AWS_REGION,
        credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY },
      });

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const { file, wordId } of pairs) {
    const doc = docMap.get(wordId);
    if (!doc) {
      console.warn(`SKIP  ${file.name} -> ${wordId} (not found in dictionarywords)`);
      skipped++;
      continue;
    }

    if (doc.example_image_url && !force) {
      console.log(
        `SKIP  ${file.name} -> ${doc.japanese_word} (${wordId}) already has image (use --force to overwrite)`
      );
      skipped++;
      continue;
    }

    const key = `dictionary/${wordId}${file.ext}`;
    const url = `https://${S3_BUCKET_NAME || "<bucket>"}.s3.${AWS_REGION || "<region>"}.amazonaws.com/${key}`;

    if (dryRun) {
      console.log(`PLAN  ${file.name}  -->  ${doc.japanese_word} (${doc.english_meaning || ""})  -->  ${key}`);
      uploaded++;
      continue;
    }

    try {
      await s3.send(
        new PutObjectCommand({
          Bucket: S3_BUCKET_NAME,
          Key: key,
          Body: readFileSync(file.fullPath),
          ContentType: CONTENT_TYPES[file.ext] || "application/octet-stream",
          CacheControl: "public, max-age=31536000",
        })
      );

      const head = await fetch(url, { method: "HEAD" });
      if (head.status !== 200) {
        throw new Error(`S3 HEAD check returned ${head.status}`);
      }

      await col.updateOne(
        { _id: new mongoose.Types.ObjectId(wordId) },
        { $set: { example_image_url: url, updatedAt: new Date() } }
      );

      if (deleteAfter) {
        unlinkSync(file.fullPath);
      }

      console.log(`OK    ${file.name}  -->  ${doc.japanese_word}  -->  ${url}`);
      uploaded++;
    } catch (err) {
      console.error(`FAIL  ${file.name}  -->  ${doc.japanese_word} (${wordId}): ${err.message}`);
      failed++;
    }
  }

  await mongoose.disconnect();

  console.log(`\nSummary: ${dryRun ? "planned" : "uploaded"}=${uploaded}, skipped=${skipped}, failed=${failed}`);
  if (failed > 0) process.exit(2);
}

main().catch(async (err) => {
  console.error(err);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
