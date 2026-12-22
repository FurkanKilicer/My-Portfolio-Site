"use client";

import { Header } from "@/components/Header";
import { STRIP_SIZES } from "@/components/lawn/items";
import { Lawn } from "@/components/lawn/Lawn";
import { useI18n } from "@/i18n/LanguageProvider";

/** The same lawn with 404 mown into it; every toy leads back to its page. */
export function NotFoundPage() {
  const { locale } = useI18n();
  return (
    <main id="main-content" lang={locale} className="stage" style={STRIP_SIZES}>
      <Header />
      <Lawn side={null} current="" lost={locale === "en" ? "/en" : "/"} />
    </main>
  );
}
