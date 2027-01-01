import { Analytics } from "@vercel/analytics/next";
import { RootProvider } from "fumadocs-ui/provider/next";
import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/site";
import { source } from "@/lib/source";
import "./globals.css";

// Everything you read. Drawn for screens, with open letters and clear word gaps.
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

// Headings. SOFT rounds the letters, opsz draws large sizes with finer detail.
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  variable: "--font-fraunces",
});

// Only the one word in the home headline, so other pages don't download it.
const frauncesItalic = Fraunces({
  subsets: ["latin"],
  style: "italic",
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces-italic",
  preload: false,
});

// Code only, so it loads when a page has some.
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  preload: false,
});

export const metadata: Metadata = {
  // Turns relative addresses (share image, canonical links) into full ones.
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME}: ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

// Our own words for Fumadocs' copy button on docs pages. Screen readers read the
// second one out after a copy.
const WORDS = {
  "Copy Markdown(page actions)": "Copy page",
  "Copied Markdown(page actions)": "Page copied",
};

/** Every docs page. The search shows these before you type. */
const searchLinks = source
  .getPages()
  .map((page): [string, string] => [page.data.title, page.url]);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${fraunces.variable} ${frauncesItalic.variable} ${geistMono.variable}`}
    >
      {/* Browser extensions add attributes to <body> before React loads. */}
      <body suppressHydrationWarning>
        {/* Starts in the device's theme. The button in the header changes it,
            and that choice is remembered. */}
        <RootProvider
          theme={{ defaultTheme: "system", enableSystem: true }}
          i18n={{ translations: WORDS }}
          search={{ options: { links: searchLinks } }}
        >
          {children}
        </RootProvider>
        <div aria-hidden className="butterui-grain" />
        {/* Vercel Analytics: counts page views. No cookies, no personal data. */}
        <Analytics />
      </body>
    </html>
  );
}
