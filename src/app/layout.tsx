import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Noto_Serif_JP } from "next/font/google";
import "./globals.css";
import { DevInspector } from "@/components/DevInspector";
import BottomNav from "@/components/BottomNav";
import AuthSessionProvider from "@/components/AuthSessionProvider";
import NavigationLoader from "@/components/NavigationLoader";

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-noto-jp",
  display: "swap",
});

const notoSerifJP = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-noto-serif-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Japanese",
  description: "A fun and interactive Japanese reading website",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Reading Kids",
  },
  icons: {
    // Setting `icons` manually replaces Next's automatic pickup of
    // src/app/icon.svg entirely, so it has to be listed explicitly here too.
    icon: "/icon.svg",
    apple: "/icons/icon-192x192.png",
  },
};

// Next 14 wants themeColor in `viewport`, not `metadata`.
export const viewport: Viewport = {
  themeColor: "#0f3460",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ja"
      className={`${notoSansJP.variable} ${notoSerifJP.variable}`}
    >
      <body
        className="min-h-screen"
        style={{
          background:
            "linear-gradient(160deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)",
          minHeight: "100dvh",
        }}
      >
        <AuthSessionProvider>
          <DevInspector>
            <NavigationLoader />
            <main className="min-h-screen">{children}</main>

            <BottomNav />
          </DevInspector>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
