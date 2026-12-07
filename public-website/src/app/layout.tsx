import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { BRANDING_ASSETS } from "@/config/branding";
import { studioConfig } from "@/config/studio";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { PageTransition } from "@/components/animations/PageTransition";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans-loaded",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-loaded",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(studioConfig.siteUrl),
  title: {
    default: `${studioConfig.name} — ${studioConfig.tagline}`,
    template: `%s | ${studioConfig.name}`,
  },
  description: studioConfig.description,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: BRANDING_ASSETS.icons.favicon16, sizes: "16x16", type: "image/png" },
      { url: BRANDING_ASSETS.icons.favicon32, sizes: "32x32", type: "image/png" },
      { url: BRANDING_ASSETS.icons.dark, sizes: "512x512", type: "image/png" },
    ],
    apple: BRANDING_ASSETS.icons.dark,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: studioConfig.siteUrl,
    siteName: studioConfig.name,
    title: `${studioConfig.name} — ${studioConfig.tagline}`,
    description: studioConfig.description,
    images: [
      {
        url: BRANDING_ASSETS.metadata.ogImage,
        width: 1200,
        height: 630,
        alt: `${studioConfig.name} — Futuristic Digital Showroom`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${studioConfig.name} — ${studioConfig.tagline}`,
    description: studioConfig.description,
    images: [BRANDING_ASSETS.metadata.ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#030712" },
    { media: "(prefers-color-scheme: light)", color: "#F4F7FE" },
  ],
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var key = 'wds-theme';
    var stored = localStorage.getItem(key);
    var pref = (stored === 'light' || stored === 'dark' || stored === 'system') ? stored : 'dark';
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = pref === 'system' ? (systemDark ? 'dark' : 'light') : pref;
    var root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolved);
    root.dataset.themePreference = pref;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-[var(--background)] text-[var(--foreground)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--accent-foreground)]"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <AnalyticsTracker />
          <Header />
          <main id="main-content" className="flex flex-1 flex-col">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
