"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="gutter flex min-h-dvh items-center">
      <div className="py-16">
        <h1 className="heading max-w-3xl">
          Sayfa yüklenemedi.
        </h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-dim sm:text-lg">
          Beklenmeyen bir sorun oluştu. Yeniden deneyebilir veya ana sayfaya dönebilirsiniz.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={reset}
            className="button justify-center bg-host text-white"
          >
            Tekrar dene
          </button>
          <Link
            href="/"
            className="button justify-center bg-ink text-ground"
          >
            Ana sayfa
          </Link>
        </div>
      </div>
    </main>
  );
}
