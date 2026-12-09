export const dynamic = "force-dynamic";

import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db/mongoose";
import User from "@/lib/db/models/User";
import { KANJI_LEVELS } from "@/constants/kanjiLevels";
import KanjiLevelsGrid from "@/components/kanji/KanjiLevelsGrid";

async function getCompletedLevels(email?: string | null): Promise<number[]> {
  if (!email) return [];
  try {
    await connectDB();
    const user = await User.findOne({ email }).select("completedKanjiLevels").lean();
    return user?.completedKanjiLevels ?? [];
  } catch {
    return [];
  }
}

export default async function KanjiPage() {
  const session = await getServerSession(authOptions);
  const serverCompletedLevels = await getCompletedLevels(session?.user?.email);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-28">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white text-xl transition-all"
          >
            ←
          </Link>
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <span
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-2xl shadow-lg"
                style={{ fontFamily: "var(--font-noto-serif-jp), serif" }}
              >
                漢
              </span>
              <span>Kanji Levels</span>
            </h1>
            <p className="text-white/60 text-sm mt-1">
              Түвшин бүр 8 энгийн ханз · 10 Levels · 80 Grade-1 Kanji (小1漢字)
            </p>
          </div>
        </div>
      </div>

      <KanjiLevelsGrid levels={KANJI_LEVELS} serverCompletedLevels={serverCompletedLevels} />
    </div>
  );
}
