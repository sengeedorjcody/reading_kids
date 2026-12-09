import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db/mongoose";
import User from "@/lib/db/models/User";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ saved: false, reason: "unauthenticated" });
    }

    const body = await req.json();
    const levelNumber = Number(body.levelNumber);
    if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > 100) {
      return NextResponse.json({ error: "Invalid levelNumber" }, { status: 400 });
    }

    await connectDB();
    await User.updateOne(
      { email: session.user.email },
      { $addToSet: { completedKanjiLevels: levelNumber } }
    );

    return NextResponse.json({ saved: true, levelNumber });
  } catch (error) {
    console.error("POST /api/kanji/complete error:", error);
    return NextResponse.json({ error: "Failed to save kanji progress" }, { status: 500 });
  }
}
