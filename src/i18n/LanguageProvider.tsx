"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import en from "@/locales/en.json";
import tr from "@/locales/tr.json";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";

const dictionaries: Record<Locale, Messages> = { tr, en };
/** The language of the address, for the HTML made at build time. */
export const PageLocale = createContext<Locale>(DEFAULT_LOCALE);

const listeners = new Set<() => void>();

// <html lang> (set by the boot script before paint) is the source of truth.
const read = (): Locale => (document.documentElement.lang === "en" ? "en" : "tr");

function setLocale(locale: Locale) {
  document.documentElement.lang = locale;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {}
  // The other language has its own address; nothing has to load for it.
  if (/^\/(en\/?)?$/.test(location.pathname)) {
    history.replaceState(null, "", (locale === "en" ? "/en" : "/") + location.search + location.hash);
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useI18n() {
  const page = useContext(PageLocale);
  const locale = useSyncExternalStore(subscribe, read, () => page);
  return { locale, setLocale, t: dictionaries[locale] };
}

