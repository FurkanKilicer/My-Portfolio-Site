import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getMetadata } from "@/lib/seo";
import "./globals.css";

// One small file: ASCII, the Turkish letters and common punctuation, weights 400-850, widths 100-125% (DESIGN.md says how to remake it).
const archivo = localFont({
  src: "./fonts/archivo.woff2",
  variable: "--font-archivo",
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

// Runs before paint so theme and locale never flash. The address decides the language; who chose English before goes to /en. The theme is the system's, unless switched in this tab.
const bootScript = `
try {
  if ((sessionStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark") document.documentElement.classList.add("dark");
  const english = /^\\/en(\\/|$)/.test(location.pathname);
  const chosen = localStorage.getItem("locale") === "en";
  document.documentElement.lang = english || (chosen && location.pathname !== "/") ? "en" : "tr";
  if (chosen && location.pathname === "/") location.replace("/en" + location.search + location.hash);
} catch {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${archivo.variable} antialiased`}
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
