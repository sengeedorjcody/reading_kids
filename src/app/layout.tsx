import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DevInspector } from "@/components/DevInspector";
import BottomNav from "@/components/BottomNav";
import AuthSessionProvider from "@/components/AuthSessionProvider";
import NavigationLoader from "@/components/NavigationLoader";

export const metadata: Metadata = {
  title: "Japanese",
  description: "A fun and interactive Japanese reading website",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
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
  themeColor: "#1a1a2e",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&family=Noto+Serif+JP:wght@400;700;900&display=swap"
        />
      </head>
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
            <main className="min-h-[100dvh]">{children}</main>

            <BottomNav />
          </DevInspector>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
