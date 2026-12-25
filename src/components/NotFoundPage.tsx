"use client";

import { useEffect } from "react";
import { Header } from "@/components/Header";
import { STRIP_SIZES } from "@/components/lawn/items";
import { Lawn } from "@/components/lawn/Lawn";
import { useI18n } from "@/i18n/LanguageProvider";

/** The same lawn with 404 mown into it; every toy leads back to its page. */
export function NotFoundPage() {
  const { t, locale } = useI18n();

  // One 404 page is built for every address, in Turkish; the language is only known here.
  useEffect(() => {
    const setTitle = () => {
      if (document.title !== t.notFound.metaTitle) document.title = t.notFound.metaTitle;
    };
    setTitle();
    // Next.js puts its own title in after this effect has run
    const observer = new MutationObserver(setTitle);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [t]);

  return (
    <main id="main-content" lang={locale} className="stage" style={STRIP_SIZES}>
      <Header />
      <Lawn side={null} current="" lost={locale === "en" ? "/en" : "/"} />
    </main>
  );
}
