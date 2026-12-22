"use client";

import { useEffect, useRef, useState } from "react";
import { Header } from "@/components/Header";
import { LAWN_ITEMS, RIM, STRIP, sideOf } from "@/components/lawn/items";
import { Lawn } from "@/components/lawn/Lawn";
import { closePanel, useNarrow, usePanel } from "@/components/lawn/usePanel";
import { Rooms } from "@/components/panels/Rooms";
import { PageLocale, useI18n } from "@/i18n/LanguageProvider";
import type { Locale } from "@/i18n/config";

const STRIP_SIZES = {
  "--rim": `${RIM}px`,
  "--strip-x": `max(${STRIP.x.share * 100}vw, ${STRIP.x.min}px)`,
  "--strip-y": `max(${STRIP.y.share * 100}dvh, ${STRIP.y.min}px)`,
} as React.CSSProperties;

/** The lawn with a page on each side of it. Opening one pans the whole world, like a camera. */
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <PageLocale value={locale}>
      <World />
    </PageLocale>
  );
}

function World() {
  const { t, locale } = useI18n();
  const hash = usePanel();
  const narrow = useNarrow();

  const onLawn = LAWN_ITEMS.some(({ id }) => id === hash);
  const current = onLawn || t.products.items.some((item) => item.slug === hash) ? hash : "";
  const side = current ? sideOf(current, narrow) : null;

  // From one page to another on the same side nothing pans, so the pages swap in place.
  const [trip, setTrip] = useState({ current, side, swap: false });
  if (trip.current !== current || trip.side !== side) {
    setTrip({ current, side, swap: side !== null && trip.side === side });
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
      <div className="world" data-side={side ?? undefined} data-swap={trip.swap || undefined}>
        <Lawn side={side} current={toy} />
        <Rooms current={current} narrow={narrow} />
      </div>
    </main>
  );
}
