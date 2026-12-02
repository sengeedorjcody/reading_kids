"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function LoaderOverlay({ message = "Уншиж байна..." }: { message?: string }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 backdrop-blur-sm"
      style={{ background: "rgba(15, 23, 42, 0.72)" }}
      role="status"
      aria-live="polite"
    >
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-4 border-white/15" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-orange-400 border-r-rose-500 animate-spin" />
      </div>
      <p className="font-mn text-white text-sm font-bold tracking-wide">{message}</p>
    </div>
  );
}

/**
 * Global navigation loader: shows a full-screen overlay whenever the user clicks
 * any internal menu/navigation link (<a> or Next.js <Link>) until the target
 * route finishes loading.
 */
export default function NavigationLoader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("Уншиж байна...");

  // Clear loader once Next.js finishes navigating to a new pathname.
  useEffect(() => {
    setLoading(false);
  }, [pathname]);

  // Clear loader on bfcache restore (browser Back/Forward).
  useEffect(() => {
    const onPageShow = () => setLoading(false);
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // Intercept clicks on internal links to show the loader immediately.
  useEffect(() => {
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      // Same route + query -> no navigation will happen.
      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        return;
      }

      setMessage(
        url.pathname.startsWith("/driving-test") || url.pathname.startsWith("/exam")
          ? "Шалгалт уншиж байна..."
          : "Уншиж байна..."
      );
      setLoading(true);

      if (fallbackTimer) clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(() => setLoading(false), 12000);
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, []);

  if (!loading) return null;
  return <LoaderOverlay message={message} />;
}
