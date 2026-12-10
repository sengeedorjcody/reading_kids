export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db/mongoose";
import DictionaryWord from "@/lib/db/models/DictionaryWord";
import { KANJI_LEVELS, KanjiLevel } from "@/constants/kanjiLevels";
import Kanji1Experience from "@/components/kanji1/Kanji1Experience";

async function loadEnrichedLevels(): Promise<KanjiLevel[]> {
  try {
    await connectDB();
    const allKanji = KANJI_LEVELS.flatMap((l) => l.items.map((i) => i.kanji));
    const docs = await DictionaryWord.find({
      japanese_word: { $in: allKanji },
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

    return KANJI_LEVELS.map((lvl) => ({
      ...lvl,
      items: lvl.items.map((item) => ({
        ...item,
        imageUrl: imgMap.get(item.kanji) || item.imageUrl,
      })),
    }));
  } catch {
    return KANJI_LEVELS;
  }
}

export default async function Kanji1Page() {
  const levels = await loadEnrichedLevels();
  return <Kanji1Experience levels={levels} />;
}
