"use client";

import { useEffect, useRef, useState } from "react";
import { Header } from "@/components/Header";
import { LAWN_ITEMS, STRIP_SIZES, sideOf } from "@/components/lawn/items";
import { Lawn } from "@/components/lawn/Lawn";
import { closePanel, usePanel } from "@/components/lawn/usePanel";
import { Rooms } from "@/components/panels/Rooms";
import { PageLocale, useI18n } from "@/i18n/LanguageProvider";
import type { Locale } from "@/i18n/config";

/** The files and widths of `--lawn-photo` in globals.css, so the browser need not wait for the CSS to find its photo. A theme chosen by hand still gets its own from there. */
const PHOTOS = ["light", "dark"].flatMap((scheme) => {
  const name = scheme === "dark" ? "night" : "day";
  return [
    { href: `/lawn/${name}-phone.avif`, media: `(prefers-color-scheme: ${scheme}) and (max-width: 47.99rem)` },
    { href: `/lawn/${name}.avif`, media: `(prefers-color-scheme: ${scheme}) and (min-width: 48rem)` },
  ];
});

/** The lawn with a page on each side of it. Opening one pans the whole world, like a camera. */
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <PageLocale value={locale}>
      {PHOTOS.map(({ href, media }) => (
        <link key={href} rel="preload" as="image" type="image/avif" href={href} media={media} fetchPriority="high" />
      ))}
      <World />
    </PageLocale>
  );
}

function World() {
  const { t, locale } = useI18n();
  const hash = usePanel();

  const onLawn = LAWN_ITEMS.some(({ id }) => id === hash);
  const current = onLawn || t.products.items.some((item) => item.slug === hash) ? hash : "";
  const side = current ? sideOf(current) : null;

  // From one page to another on the same side nothing pans, so the pages swap in place.
  const [trip, setTrip] = useState({ current, side, swap: false, back: false });
  if (trip.current !== current || trip.side !== side) {
    setTrip({ current, side, swap: side !== null && trip.side === side, back: side === null });
  }

  useEffect(() => {
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.meta.description);
  }, [t]);

  // Projects that have no toy of their own live in the crate.
  const toy = onLawn || !current ? current : "projects";
  const lastToy = useRef("");
  useEffect(() => {
    if (!toy) {
      // Back on the lawn: carry on from the toy that was opened.
      if (lastToy.current)
        document.querySelector<HTMLElement>(`.lawn-label[href="#${lastToy.current}"]`)?.focus({ preventScroll: true });
      return;
    }
    lastToy.current = toy;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closePanel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toy]);

  return (
    <main id="main-content" lang={locale} className="stage" style={STRIP_SIZES}>
      <Header />
      <div className="world" data-side={side ?? undefined} data-swap={trip.swap || undefined} data-back={trip.back || undefined}>
        <Lawn side={side} current={toy} />
        <Rooms current={current} />
      </div>
    </main>
  );
}
