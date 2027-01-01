import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getMetadata } from "@/lib/seo";
import "./globals.css";

// One small file: ASCII, the Turkish letters and common punctuation, weights 400-850, widths 100-125% (DESIGN.md says how to remake it).
const sansFlex = localFont({
  src: "./fonts/google-sans-flex.woff2",
  variable: "--font-sans-flex",
  weight: "400 850",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
  display: "swap",
});

export const metadata: Metadata = getMetadata("tr");

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6eae5" },
    { media: "(prefers-color-scheme: dark)", color: "#11171c" },
  ],
  colorScheme: "light dark",
};

// Runs before paint so theme and locale never flash. At / the language is the one chosen before, or else the browser's own: Turkish, or English for everyone else, who goes to /en.
// Search engines read with an English browser; they stay, or / would drop out of their results. The theme is the system's, unless switched in this tab.
const bootScript = `
try {
  if ((sessionStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark") document.documentElement.classList.add("dark");
  const english = /^\\/en(\\/|$)/.test(location.pathname);
  const robot = /bot|crawl|spider|slurp|google|lighthouse/i.test(navigator.userAgent);
  const wanted = localStorage.getItem("locale") || (robot || /^tr/i.test(navigator.language) ? "tr" : "en");
  document.documentElement.lang = english || (wanted === "en" && location.pathname !== "/") ? "en" : "tr";
  if (wanted === "en" && location.pathname === "/") location.replace("/en" + location.search + location.hash);
} catch {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${sansFlex.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* The site has its own dark mode; the Dark Reader extension stays out, or it breaks hydration. */}
        <meta name="darkreader-lock" />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
