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
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="site-header absolute right-5 top-3 z-10 flex gap-2 md:top-5">
      <div role="group" aria-label={t.a11y.language} className="relative flex h-9 rounded-full bg-white text-sm font-bold">
        <span
          aria-hidden
          className={`absolute inset-y-1 left-1 w-9 rounded-full bg-black transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none ${locale === "en" ? "translate-x-9" : ""}`}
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
            className={`relative grid w-10 place-items-center rounded-full transition-colors duration-200 after:absolute after:-inset-y-1 after:inset-x-0 first-of-type:pl-1 last-of-type:pr-1 ${id === locale ? "text-white" : "text-black/65 hover:text-black"}`}
          >
            {id.toUpperCase()}
          </a>
        ))}
      </div>
      <button
        type="button"
        onClick={toggleTheme}
        data-theme-toggle
        className="press touch grid h-9 min-w-9 place-items-center rounded-full bg-white px-2 text-black"
        aria-label={t.a11y.toggleTheme}
      >
        {theme === "dark" ? <IconSun className="h-4.5 w-4.5" /> : <IconMoon className="h-4.5 w-4.5" />}
      </button>
    </header>
  );
}
