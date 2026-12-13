export interface FacebookPluginData {
  streamUrl: string | null;
  sdUrl: string | null;
  thumbnailUrl: string | null;
}

interface CacheEntry {
  data: FacebookPluginData;
  expiresAt: number;
}

const CACHE = new Map<string, CacheEntry>();
const IN_FLIGHT = new Map<string, Promise<FacebookPluginData>>();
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

function extractThumbnailUrl(html: string): string | null {
  // Prefer the actual video poster <img> tag (usually /v/t15.5256-10/...jpg)
  const videoPosterImg = html.match(
    /<img[^>]+src="(https:\/\/scontent[^"]*\/t15\.5256-10\/[^"]+)"/i
  );
  if (videoPosterImg?.[1]) {
    return videoPosterImg[1].replace(/&amp;/g, "&");
  }

  // Fallback to any scontent <img> tag
  const anyImg = html.match(/<img[^>]+src="(https:\/\/scontent[^"]+)"/i);
  if (anyImg?.[1]) {
    return anyImg[1].replace(/&amp;/g, "&");
  }

  // Fallback to JSON-escaped t15.5256-10 URL
  const jsonThumb = html.match(/https:\\\/\\\/scontent[^"]*t15\.5256-10[^"]+/i);
  if (jsonThumb?.[0]) {
    return jsonThumb[0].replace(/\\\//g, "/").replace(/\\u0025/g, "%").replace(/&amp;/g, "&");
  }

  return null;
}

export async function fetchFacebookPluginData(
  canonicalUrl: string
): Promise<FacebookPluginData> {
  const now = Date.now();
  const cached = CACHE.get(canonicalUrl);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const pending = IN_FLIGHT.get(canonicalUrl);
  if (pending) return pending;

  const task = (async (): Promise<FacebookPluginData> => {
    try {
      const pluginUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        canonicalUrl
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
      const thumbnailUrl = extractThumbnailUrl(html);

      const data: FacebookPluginData = {
        streamUrl: hdUrl || sdUrl || null,
        sdUrl: sdUrl || null,
        thumbnailUrl,
      };

      CACHE.set(canonicalUrl, { data, expiresAt: Date.now() + CACHE_TTL_MS });
      return data;
    } catch {
      return { streamUrl: null, sdUrl: null, thumbnailUrl: null };
    } finally {
      IN_FLIGHT.delete(canonicalUrl);
    }
  })();

  IN_FLIGHT.set(canonicalUrl, task);
  return task;
}
