"use client";

import Link from "next/link";
import { Header } from "@/components/Header";
import { useI18n } from "@/i18n/LanguageProvider";

export function NotFoundPage() {
  const { t, locale } = useI18n();
  const home = locale === "en" ? "/en" : "/";
  const n = t.notFound;

  return (
    <>
      <Header />
      <main id="main-content" className="gutter flex min-h-svh flex-col justify-center pt-14">
        <p className="display text-[24vw] text-host-text">{n.code}</p>
        <h1 className="heading mt-6 max-w-4xl">{n.title}</h1>
        <p className="mt-5 max-w-lg text-lg leading-8">{n.summary}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={home} className="button bg-host text-white">
            {n.home}
          </Link>
          <Link href={`${home}#contact`} className="button bg-ink text-ground">
            {n.contact}
          </Link>
        </div>
      </main>
    </>
  );
}
