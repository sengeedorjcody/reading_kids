import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db/mongoose";
import Reel from "@/lib/db/models/Reel";
import { parseFacebookReelUrl, type ParsedFacebookReel } from "@/lib/reels/parseFacebookReelUrl";

async function resolveShareLink(parsed: ParsedFacebookReel): Promise<ParsedFacebookReel> {
  if (!parsed.needsRedirectResolve) return parsed;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(parsed.canonicalUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ReadingKidsBot/1.0)",
      },
    });
    clearTimeout(timer);
    if (res.url) {
      const resolved = parseFacebookReelUrl(res.url);
      if (resolved && !resolved.needsRedirectResolve) {
        return resolved;
      }
    }
  } catch {
    // Fall back to the original share URL if redirect resolution fails
  }
  return parsed;
}

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("all") === "true" ? {} : { isActive: true };
  const reels = await Reel.find(filter).sort({ order: 1, createdAt: -1 }).lean();
  return NextResponse.json(JSON.parse(JSON.stringify(reels)));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const isAdmin = Boolean(session?.user && (session.user as { isAdmin?: boolean }).isAdmin);
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const body = await req.json();

  const rawInputs: string[] = Array.isArray(body.urls)
    ? body.urls
    : typeof body.url === "string"
      ? body.url.split(/\r?\n/)
      : [];

  const cleanedInputs = rawInputs.map((s) => String(s).trim()).filter(Boolean);
  if (cleanedInputs.length === 0) {
    return NextResponse.json({ error: "Facebook Reel link оруулна уу" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const created = [];
  const existing = [];
  const invalid: string[] = [];

  for (const raw of cleanedInputs) {
    const initial = parseFacebookReelUrl(raw);
    if (!initial) {
      invalid.push(raw);
      continue;
    }

    const resolved = await resolveShareLink(initial);

    const found = await Reel.findOne({ reelId: resolved.reelId }).lean();
    if (found) {
      existing.push(found);
      continue;
    }

    const doc = await Reel.create({
      url: resolved.canonicalUrl,
      reelId: resolved.reelId,
      title: cleanedInputs.length === 1 ? title : "",
      order: typeof body.order === "number" ? body.order : 0,
      isActive: true,
    });
    created.push(doc.toObject());
  }

  if (created.length === 0 && existing.length === 0) {
    return NextResponse.json(
      { error: "Зөв Facebook Reel link оруулна уу (ж.нь facebook.com/reel/...)", invalid },
      { status: 400 }
    );
  }

  return NextResponse.json(
    JSON.parse(JSON.stringify({ created, existing, invalid })),
    { status: created.length > 0 ? 201 : 200 }
  );
}
