import fs from "node:fs";
import path from "node:path";
import { S3Client, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const region = process.env.AWS_REGION;
const bucket = process.env.S3_BUCKET_NAME;

if (!region || !bucket || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
  console.error("Missing AWS_REGION / S3_BUCKET_NAME / AWS credentials in .env.local or .env");
  process.exit(1);
}

const s3 = new S3Client({
  region,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const targetDir = process.argv[2] || "public/library";
const prefix = process.argv[3] || "library";

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (/\.(jpe?g|png|webp)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const files = walk(targetDir).sort();
console.log(`Uploading ${files.length} files from ${targetDir} to s3://${bucket}/${prefix}/ ...`);

async function withRetry(fn, retries = 5) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const delay = 500 * (i + 1);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

let uploaded = 0;
let skipped = 0;
for (const file of files) {
  const rel = path.relative(targetDir, file).split(path.sep).join("/");
  const key = `${prefix}/${rel}`;
  const ext = path.extname(file).toLowerCase();
  const contentType =
    ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";

  const body = fs.readFileSync(file);

  // Skip if already uploaded with same byte length
  let existsSameSize = false;
  try {
    const head = await withRetry(
      () => s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key })),
      3
    );
    if (head.ContentLength === body.length) existsSameSize = true;
  } catch {
    // not found -> upload
  }

  if (existsSameSize) {
    skipped += 1;
  } else {
    await withRetry(() =>
      s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          CacheControl: "public, max-age=31536000, immutable",
        })
      )
    );
    uploaded += 1;
  }

  const done = uploaded + skipped;
  if (done % 10 === 0 || done === files.length) {
    console.log(`  ${done}/${files.length} (uploaded: ${uploaded}, skipped: ${skipped}, latest: ${key})`);
  }
}

console.log(`Done! Base URL: https://${bucket}.s3.${region}.amazonaws.com/${prefix}`);
