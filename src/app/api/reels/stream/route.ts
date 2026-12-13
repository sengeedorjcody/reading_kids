import { NextRequest, NextResponse } from "next/server";
import { parseFacebookReelUrl } from "@/lib/reels/parseFacebookReelUrl";

interface CachedStream {
  streamUrl: string | null;
  sdUrl: string | null;
  expiresAt: number;
}

const STREAM_CACHE = new Map<string, CachedStream>();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

function extractJsonStringField(html: string, fieldNames: string[]): string | null {
  for (const name of fieldNames) {
    const re = new RegExp(`"${name}":"(https:[^"]+)"`);
    const match = html.match(re);
    if (match?.[1]) {
      try {
        return JSON.parse(`"${match[1]}"`) as string;
      } catch {
        return match[1].replace(/\\\//g, "/");
      }
    }
  }
  return null;
}

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get("url") ?? "";
  const parsed = parseFacebookReelUrl(rawUrl);

  if (!parsed) {
    return NextResponse.json({ error: "Invalid Facebook Reel URL" }, { status: 400 });
  }

  const now = Date.now();
  const cached = STREAM_CACHE.get(parsed.canonicalUrl);
  if (cached && cached.expiresAt > now) {
    return NextResponse.json({
      streamUrl: cached.streamUrl,
      sdUrl: cached.sdUrl,
      fallback: !cached.streamUrl,
    });
  }

  try {
    const pluginUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
      parsed.canonicalUrl
    )}&show_text=false`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(pluginUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      cache: "no-store",
    });
    clearTimeout(timer);

    const html = await res.text();

    const hdUrl = extractJsonStringField(html, [
      "hd_src_no_ratelimit",
      "hd_src",
      "playable_url_quality_hd",
    ]);
    const sdUrl = extractJsonStringField(html, [
      "sd_src_no_ratelimit",
      "sd_src",
      "playable_url",
    ]);

    const streamUrl = hdUrl || sdUrl || null;

    STREAM_CACHE.set(parsed.canonicalUrl, {
      streamUrl,
      sdUrl,
      expiresAt: now + CACHE_TTL_MS,
    });

    return NextResponse.json({
      streamUrl,
      sdUrl,
      fallback: !streamUrl,
    });
  } catch {
    return NextResponse.json({
      streamUrl: null,
      sdUrl: null,
      fallback: true,
    });
  }
}
