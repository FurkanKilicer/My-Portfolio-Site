"use client";

import { IconMoon, IconSun } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/LanguageProvider";
import { useTheme } from "@/i18n/ThemeProvider";

const LANGUAGES: { id: Locale; href: string; name: string }[] = [
  { id: "tr", href: "/", name: "Türkçe" },
  { id: "en", href: "/en", name: "English" },
];

/** Floats over the lawn; navigation is the objects themselves. */
export function Header() {
  const { t, locale, setLocale } = useI18n();
  const { toggleTheme } = useTheme();

  return (
    <header className="site-header absolute right-5 top-3 z-10 flex gap-2 md:top-5">
      <div role="group" aria-label={t.a11y.language} className="key relative flex h-9 text-sm font-bold">
        <span
          aria-hidden
          className={`absolute inset-y-1 left-1 w-9 rounded-[0.6rem] bg-black supports-[corner-shape:squircle]:rounded-[1.1rem] supports-[corner-shape:squircle]:[corner-shape:squircle] transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none ${locale === "en" ? "translate-x-9" : ""}`}
        />
        {/* Real links, so search engines find the other language too */}
        {LANGUAGES.map(({ id, href, name }) => (
          <a
            key={id}
            href={href}
            hrefLang={id}
            lang={id}
            aria-label={`${id.toUpperCase()}, ${name}`}
            aria-current={id === locale ? "true" : undefined}
            onClick={(e) => {
              if (e.ctrlKey || e.metaKey || e.shiftKey) return;
              e.preventDefault();
              setLocale(id);
            }}
            className={`relative grid w-10 place-items-center rounded-[0.6rem] transition-colors duration-200 after:absolute after:-inset-y-1 after:inset-x-0 first-of-type:pl-1 last-of-type:pr-1 ${id === locale ? "text-white" : "text-black/65 hover:text-black"}`}
          >
            {id.toUpperCase()}
          </a>
        ))}
      </div>
      <button
        type="button"
        onClick={toggleTheme}
        data-theme-toggle
        className="key touch grid h-9 min-w-9 place-items-center px-1.5"
        aria-label={t.a11y.toggleTheme}
      >
        {/* Chosen by the class on <html>, which is there before the first paint; the script comes later */}
        <IconSun className="hidden h-5.5 w-5.5 [html.dark_&]:block" />
        <IconMoon className="h-5.5 w-5.5 [html.dark_&]:hidden" />
      </button>
    </header>
  );
}
