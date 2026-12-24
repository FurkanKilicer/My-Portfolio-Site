"use client";

import { useEffect, useRef, useState } from "react";
import { Header } from "@/components/Header";
import { LAWN_ITEMS, ORDER, STRIP_SIZES, sideOf } from "@/components/lawn/items";
import { Lawn } from "@/components/lawn/Lawn";
import { closePanel, useNarrow, usePanel } from "@/components/lawn/usePanel";
import { Rooms } from "@/components/panels/Rooms";
import { PageLocale, useI18n } from "@/i18n/LanguageProvider";
import type { Locale } from "@/i18n/config";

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

  // How far along the strip a page is; the projects follow the crate they come from.
  const place = onLawn
    ? ORDER.findIndex((id) => id === current)
    : ORDER.indexOf("projects") + (1 + t.products.items.findIndex((item) => item.slug === current)) / 100;
  // From one page to another on the same side nothing pans, so the pages swap in place (on a phone they slide past each other).
  const [trip, setTrip] = useState<{ current: string; side: typeof side; place: number; swap?: "next" | "back" }>({ current, side, place });
  if (trip.current !== current || trip.side !== side) {
    setTrip({ current, side, place, swap: side !== null && trip.side === side ? (place > trip.place ? "next" : "back") : undefined });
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
      <div className="world" data-side={side ?? undefined} data-swap={trip.swap}>
        <Lawn side={side} current={toy} />
        <Rooms current={current} narrow={narrow} />
      </div>
    </main>
  );
}
