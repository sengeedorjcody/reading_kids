import { ITEMS, QUESTIONS, hazardImageUrl, type DrivingQuestion } from "./drivingTest";
import { HAZARD, type HazardQuestion } from "./driving/hazard";

export type ExamCategory = "karimen" | "honmen";

export type ExamEntry =
  | { kind: "regular"; num: number; question: DrivingQuestion }
  | { kind: "hazard"; num: number; hazard: HazardQuestion; image?: string };

export interface ExamDefinition {
  category: ExamCategory;
  no: number;
  title: string;
  durationSec: number;
  maxScore: number;
  passScore: number;
  entries: ExamEntry[];
}

export const KARIMEN_EXAM_COUNT = 16;
export const HONMEN_EXAM_COUNT = 16;

// Deterministic PRNG (mulberry32) so every exam number always has the exact same questions in the exact same order.
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: readonly T[], seed: number): T[] {
  const out = [...arr];
  const rand = mulberry32(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const byItem = new Map<number, DrivingQuestion[]>();
for (const q of QUESTIONS) {
  const list = byItem.get(q.item);
  if (list) list.push(q);
  else byItem.set(q.item, [q]);
}

const stage1ItemIds = new Set(ITEMS.filter((i) => i.stage === 1).map((i) => i.id));
const STAGE1_POOL: DrivingQuestion[] = QUESTIONS.filter((q) => stage1ItemIds.has(q.item));
const ALL_POOL: DrivingQuestion[] = QUESTIONS;
const SIGN_POOL: DrivingQuestion[] = byItem.get(519) ?? [];

// Primary source item IDs for the first exams (matching PDF/book mock exam order).
const KARIMEN_PRIMARY_ITEMS: Record<number, number> = {
  1: 507,
  2: 508,
  3: 509,
  4: 510,
  5: 511,
  6: 301,
  7: 302,
  8: 303,
};

const HONMEN_PRIMARY_ITEMS: Record<number, number> = {
  1: 512,
  2: 513,
  3: 514,
  4: 515,
  5: 401,
  6: 402,
  7: 403,
};

function takeUnique(primary: DrivingQuestion[], fallbackPool: DrivingQuestion[], target: number, seed: number): DrivingQuestion[] {
  const picked: DrivingQuestion[] = [];
  const seen = new Set<string>();
  for (const q of primary) {
    if (picked.length >= target) break;
    if (!seen.has(q.id)) {
      seen.add(q.id);
      picked.push(q);
    }
  }
  if (picked.length < target) {
    for (const q of seededShuffle(fallbackPool, seed)) {
      if (picked.length >= target) break;
      if (!seen.has(q.id)) {
        seen.add(q.id);
        picked.push(q);
      }
    }
  }
  return picked;
}

function pickHazards(examNo: number): HazardQuestion[] {
  // Exams 1..4 use HAZARD 11..30 (the 4 PDF Honmen danger-prediction blocks of 5).
  // Exams 5..6 use HAZARD 1..10. Remaining exams rotate deterministically across all 30.
  const byNo = new Map<number, HazardQuestion>(HAZARD.map((h) => [h.no, h]));
  if (examNo >= 1 && examNo <= 4) {
    const start = 11 + (examNo - 1) * 5;
    const block = [0, 1, 2, 3, 4].map((d) => byNo.get(start + d)).filter((x): x is HazardQuestion => Boolean(x));
    if (block.length === 5) return block;
  }
  if (examNo === 5) {
    const block = [1, 2, 3, 4, 5].map((n) => byNo.get(n)).filter((x): x is HazardQuestion => Boolean(x));
    if (block.length === 5) return block;
  }
  if (examNo === 6) {
    const block = [6, 7, 8, 9, 10].map((n) => byNo.get(n)).filter((x): x is HazardQuestion => Boolean(x));
    if (block.length === 5) return block;
  }
  return seededShuffle(HAZARD, 9000 + examNo * 97).slice(0, 5);
}

const cache = new Map<string, ExamDefinition>();

export function getExamDefinition(category: ExamCategory, no: number): ExamDefinition {
  const key = `${category}-${no}`;
  const cached = cache.get(key);
  if (cached) return cached;

  if (category === "karimen") {
    const primaryId = KARIMEN_PRIMARY_ITEMS[no];
    const primary = primaryId ? byItem.get(primaryId) ?? [] : [];
    // Include 4 official road-sign/marking questions (item 519) per Karimen exam, rotated deterministically
    const signSlice = seededShuffle(SIGN_POOL, 5190 + no * 37).slice(0, 4);
    // Exam 9 prioritizes our newest Karimen set (516) first, then Stage 1 pool.
    const extraFirst = no === 9 ? byItem.get(516) ?? [] : [];
    const regular = takeUnique([...primary, ...signSlice, ...extraFirst], STAGE1_POOL, 50, 1000 + no * 131);
    const def: ExamDefinition = {
      category: "karimen",
      no,
      title: `Karimen exam no ${no}`,
      durationSec: 30 * 60,
      maxScore: 50,
      passScore: 45,
      entries: regular.map((question, i) => ({ kind: "regular", num: i + 1, question })),
    };
    cache.set(key, def);
    return def;
  }

  const primaryId = HONMEN_PRIMARY_ITEMS[no];
  const primary = primaryId ? byItem.get(primaryId) ?? [] : [];
  // Include 6 official road-sign/marking questions (item 519) per Honmen exam, rotated deterministically
  const signSlice = seededShuffle(SIGN_POOL, 6190 + no * 53).slice(0, 6);
  // Exam 8 prioritizes our newest Honmen sets (517 + 518 = 80 qs) first, then full pool.
  const extraFirst = no === 8 ? [...(byItem.get(517) ?? []), ...(byItem.get(518) ?? [])] : [];
  const regular = takeUnique([...primary, ...signSlice, ...extraFirst], ALL_POOL, 90, 2000 + no * 193);
  const hazards = pickHazards(no);

  const entries: ExamEntry[] = [
    ...regular.map((question, i): ExamEntry => ({ kind: "regular", num: i + 1, question })),
    ...hazards.map((hazard, i): ExamEntry => ({
      kind: "hazard",
      num: 91 + i,
      hazard,
      image: hazardImageUrl(hazard.no),
    })),
  ];

  const def: ExamDefinition = {
    category: "honmen",
    no,
    title: `Honmen exam no ${no}`,
    durationSec: 50 * 60,
    maxScore: 100,
    passScore: 90,
    entries,
  };
  cache.set(key, def);
  return def;
}
