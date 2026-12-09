export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db/mongoose";
import DictionaryWord from "@/lib/db/models/DictionaryWord";
import { getKanjiLevel, KANJI_LEVELS, KanjiLevel } from "@/constants/kanjiLevels";
import KanjiLevelView from "@/components/kanji/KanjiLevelView";

async function enrichWithDictionaryImages(level: KanjiLevel): Promise<KanjiLevel> {
  try {
    await connectDB();
    const chars = level.items.map((i) => i.kanji);
    const docs = await DictionaryWord.find({
      japanese_word: { $in: chars },
      example_image_url: { $nin: [null, ""] },
    })
      .select("japanese_word example_image_url")
      .lean();

    const imgMap = new Map<string, string>();
    for (const d of docs) {
      if (d.japanese_word && d.example_image_url) {
        imgMap.set(d.japanese_word, d.example_image_url);
      }
    }

    return {
      ...level,
      items: level.items.map((item) => ({
        ...item,
        imageUrl: imgMap.get(item.kanji) || item.imageUrl,
      })),
    };
  } catch {
    return level;
  }
}

export default async function KanjiLevelPage({
  params,
}: {
  params: { levelId: string };
}) {
  const levelNum = Number(params.levelId);
  const baseLevel = Number.isInteger(levelNum) ? getKanjiLevel(levelNum) : undefined;
  if (!baseLevel) notFound();

  const enriched = await enrichWithDictionaryImages(baseLevel);

  return <KanjiLevelView levelData={enriched} totalLevels={KANJI_LEVELS.length} />;
}
