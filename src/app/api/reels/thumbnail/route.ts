import { NextRequest, NextResponse } from "next/server";
import { parseFacebookReelUrl } from "@/lib/reels/parseFacebookReelUrl";
import { fetchFacebookPluginData } from "@/lib/reels/fetchFacebookPluginData";

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get("url") ?? "";
  const parsed = parseFacebookReelUrl(rawUrl);

  if (!parsed) {
    return new NextResponse("Invalid URL", { status: 400 });
  }

  const data = await fetchFacebookPluginData(parsed.canonicalUrl);
  if (!data.thumbnailUrl) {
    return new NextResponse("Thumbnail not found", { status: 404 });
  }

  try {
    const imgRes = await fetch(data.thumbnailUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
      },
    });
    if (!imgRes.ok) {
      return new NextResponse("Failed to fetch thumbnail", { status: 502 });
    }

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const buffer = await imgRes.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=1800, stale-while-revalidate=3600",
      },
    });
  } catch {
    return new NextResponse("Thumbnail fetch error", { status: 502 });
  }
}
