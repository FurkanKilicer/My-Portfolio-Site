"use client";

import { useI18n } from "@/i18n/LanguageProvider";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t, locale } = useI18n();

  return (
    <html lang={locale}>
      <body className="min-h-full bg-[#0a0a0a] text-[#fafafa]">
        <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6">
          <h1 className="text-3xl font-semibold tracking-tight">
            {t.error.siteTitle}
          </h1>
          <p className="mt-4 text-base leading-7 text-[#a1a1aa]">
            {t.error.siteSummary}
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-8 w-fit rounded-lg bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-[#0a0a0a]"
          >
            {t.error.retry}
          </button>
        </main>
      </body>
    </html>
  );
}
