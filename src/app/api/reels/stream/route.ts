import { NextRequest, NextResponse } from "next/server";
import { parseFacebookReelUrl } from "@/lib/reels/parseFacebookReelUrl";
import { fetchFacebookPluginData } from "@/lib/reels/fetchFacebookPluginData";

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get("url") ?? "";
  const parsed = parseFacebookReelUrl(rawUrl);

  if (!parsed) {
    return NextResponse.json({ error: "Invalid Facebook Reel URL" }, { status: 400 });
  }

  const data = await fetchFacebookPluginData(parsed.canonicalUrl);
  return NextResponse.json({
    streamUrl: data.streamUrl,
    sdUrl: data.sdUrl,
    thumbnailUrl: data.thumbnailUrl,
    fallback: !data.streamUrl,
  });
}
