import { connectDB } from "@/lib/db/mongoose";
import LogoItem from "@/lib/db/models/LogoItem";
import LogoExplorer, { type LogoItemDTO } from "@/components/logo/LogoExplorer";

export const dynamic = "force-dynamic";

export default async function LogoPage() {
  await connectDB();
  const docs = await LogoItem.find({ isPublished: true })
    .sort({ order: 1, createdAt: 1 })
    .lean();

  const logos: LogoItemDTO[] = docs.map((d) => ({
    _id: String(d._id),
    slug: d.slug,
    title: d.title,
    titleJapanese: d.titleJapanese,
    category: d.category,
    description: d.description,
    imageUrl: d.imageUrl,
    imageWidth: d.imageWidth,
    imageHeight: d.imageHeight,
    hotspots: (d.hotspots ?? []).map((h) => ({
      kanji: h.kanji,
      reading: h.reading,
      romaji: h.romaji,
      translation: h.translation,
      explanation: h.explanation,
      breakdown: (h.breakdown ?? []).map((b) => ({
        char: b.char,
        reading: b.reading,
        meaning: b.meaning,
      })),
      x: h.x,
      y: h.y,
      width: h.width,
      height: h.height,
    })),
    order: d.order ?? 0,
  }));

  return <LogoExplorer logos={logos} />;
}
