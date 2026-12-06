import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Analytics from "./Analytics";
import "@/app/globals.css";

// Design language decision (5 Dec 2026): load Plus Jakarta Sans for real.
// Weights per the type scale in globals.css.
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

// Static export is served under /map-explora in production, so root-relative
// asset paths must carry the base path explicitly.
const base = process.env.NODE_ENV === "production" ? "/map-explora" : "";

export const viewport: Viewport = {
  themeColor: "#14B8A6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  alternates: { canonical: "https://derryl-ditra.github.io/map-explora/" },
  title: "Find under-5 activities in Jabodetabek",
  description: "Explore activities for children under 5 across the Jabodetabek area.",
  manifest: `${base}/manifest.webmanifest`,
  icons: {
    icon: [
      { url: `${base}/favicon.ico`, sizes: "any" },
      { url: `${base}/icon.svg`, type: "image/svg+xml" },
      { url: `${base}/icon-192.png`, sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: `${base}/apple-touch-icon.png`, sizes: "180x180" }],
  },
  openGraph: {
    siteName: "Map Explora",
    title: "Find under-5 activities in Jabodetabek",
    description: "Explore activities for children under 5 across the Jabodetabek area.",
    url: "https://derryl-ditra.github.io/map-explora/",
    type: "website",
    locale: "en_US",
    images: [{ url: "https://derryl-ditra.github.io/map-explora/og-preview-v2.png", width: 1200, height: 630, alt: "Map Explora rocking horse on a map of Jabodetabek" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Find under-5 activities in Jabodetabek",
    description: "Explore activities for children under 5 across the Jabodetabek area.",
    images: [{url:"https://derryl-ditra.github.io/map-explora/og-preview-v2.png",alt:"Map Explora rocking horse on a map of Jabodetabek"}],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Map Explora",
  },
  // Opt in to OS-level text scaling where the browser supports it
  // (progressive enhancement; ignored elsewhere). Root font-size is
  // intentionally never set so the user agent preference rules.
  other: { "text-scale": "scale" },
};

export default function RootDocument({
  children, language,
}: Readonly<{
  children: React.ReactNode; language: "en" | "id";
}>) {
  return (
    <html lang={language} className={`h-full antialiased ${plusJakarta.variable}`} suppressHydrationWarning>
      {/* Shared document markup is rendered only by language root layouts. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <link rel="preconnect" href="https://tiles.openfreemap.org" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://tiles.openfreemap.org" />
      </head>
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>
        {children}
        {/* Privacy-friendly, cookie-free visit + referrer stats (GoatCounter free tier).
            Gated: skips owner browsers (GoatCounter opt-out) and QA runs (?qa=1). */}
        <Analytics />
      </body>
    </html>
  );
}
// Trailing sentinel: absorbs the web editor last-line indent artifact.
