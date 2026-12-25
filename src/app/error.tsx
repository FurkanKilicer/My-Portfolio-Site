"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useI18n } from "@/i18n/LanguageProvider";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t, locale } = useI18n();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="gutter flex min-h-dvh items-center">
      <div className="py-16">
        <h1 className="heading max-w-3xl">
          {t.error.title}
        </h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-dim sm:text-lg">
          {t.error.summary}
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={reset}
            className="button justify-center bg-host text-white"
          >
            {t.error.retry}
          </button>
          <Link
            href={locale === "en" ? "/en" : "/"}
            className="button justify-center bg-ink text-ground"
          >
            {t.error.home}
          </Link>
        </div>
      </div>
    </main>
  );
}
