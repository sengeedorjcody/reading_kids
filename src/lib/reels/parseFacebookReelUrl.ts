export interface ParsedFacebookReel {
  canonicalUrl: string;
  reelId: string;
  needsRedirectResolve: boolean;
}

/**
 * Parses and normalizes a copy-pasted Facebook Reel / Video URL.
 * Supports:
 * - facebook.com/reel/1870957804146526/?s=single_unit
 * - https://www.facebook.com/reel/1870957804146526/
 * - https://m.facebook.com/reel/1870957804146526
 * - https://www.facebook.com/watch/?v=1870957804146526
 * - https://www.facebook.com/<page>/videos/1870957804146526/
 * - https://www.facebook.com/share/r/<token>/
 * - https://www.facebook.com/share/v/<token>/
 * - https://fb.watch/<token>/
 */
export function parseFacebookReelUrl(rawInput: string): ParsedFacebookReel | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Add https:// if user copied without scheme (e.g. facebook.com/reel/...)
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const isFacebookHost =
    host === "facebook.com" ||
    host.endsWith(".facebook.com") ||
    host === "fb.watch" ||
    host === "fb.com";

  if (!isFacebookHost) return null;

  // 1. Direct /reel/<id>
  const reelMatch = parsed.pathname.match(/\/reel\/(\d+)/i);
  if (reelMatch) {
    const reelId = reelMatch[1];
    return {
      canonicalUrl: `https://www.facebook.com/reel/${reelId}/`,
      reelId,
      needsRedirectResolve: false,
    };
  }

  // 2. /videos/<id> or /<user>/videos/<id>
  const videosMatch = parsed.pathname.match(/\/videos\/(?:[^/]+\/)?(\d+)/i);
  if (videosMatch) {
    const reelId = videosMatch[1];
    return {
      canonicalUrl: `https://www.facebook.com/reel/${reelId}/`,
      reelId,
      needsRedirectResolve: false,
    };
  }

  // 3. /watch/?v=<id>
  const watchV = parsed.searchParams.get("v");
  if (watchV && /^\d+$/.test(watchV)) {
    return {
      canonicalUrl: `https://www.facebook.com/reel/${watchV}/`,
      reelId: watchV,
      needsRedirectResolve: false,
    };
  }

  // 4. Share / short links: facebook.com/share/r/<token>, facebook.com/share/v/<token>, fb.watch/<token>
  const shareMatch = parsed.pathname.match(/\/share\/[rv]\/([A-Za-z0-9_-]+)/i);
  if (shareMatch) {
    const token = shareMatch[1];
    return {
      canonicalUrl: `https://www.facebook.com${parsed.pathname.replace(/\/+$/, "")}/`,
      reelId: `share-${token}`,
      needsRedirectResolve: true,
    };
  }

  if (host === "fb.watch") {
    const token = parsed.pathname.replace(/^\/+|\/+$/g, "");
    if (token) {
      return {
        canonicalUrl: `https://fb.watch/${token}/`,
        reelId: `fbwatch-${token}`,
        needsRedirectResolve: true,
      };
    }
  }

  return null;
}

/**
 * Builds the official Facebook Video Plugin iframe embed URL for a vertical Reel.
 */
export function buildFacebookEmbedUrl(
  canonicalUrl: string,
  opts?: { autoplay?: boolean }
): string {
  const params = new URLSearchParams({
    href: canonicalUrl,
    show_text: "false",
    t: "0",
  });
  if (opts?.autoplay) {
    params.set("autoplay", "true");
  }
  return `https://www.facebook.com/plugins/video.php?${params.toString()}`;
}
