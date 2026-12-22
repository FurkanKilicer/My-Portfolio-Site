"use client";

import { IconMoon, IconSun } from "@/components/icons";
import { useI18n } from "@/i18n/LanguageProvider";
import { useTheme } from "@/i18n/ThemeProvider";

/** Floats over the lawn; navigation is the objects themselves. */
export function Header() {
  const { t, locale, setLocale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const button = "press touch grid h-9 min-w-9 place-items-center rounded-full bg-white px-2 text-sm font-bold text-black";

  return (
    <header className="site-header absolute right-3 top-3 z-10 flex gap-2 sm:right-5 sm:top-5">
      {/* A real link, so search engines find the other language too */}
      <a
        href={locale === "tr" ? "/en" : "/"}
        hrefLang={locale === "tr" ? "en" : "tr"}
        onClick={(e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          setLocale(locale === "tr" ? "en" : "tr");
        }}
        className={button}
        aria-label={`${t.a11y.language}: ${locale === "tr" ? "EN, English" : "TR, Türkçe"}`}
      >
        {locale === "tr" ? "EN" : "TR"}
      </a>
      <button type="button" onClick={toggleTheme} data-theme-toggle className={button} aria-label={t.a11y.toggleTheme}>
        {theme === "dark" ? <IconSun className="h-4.5 w-4.5" /> : <IconMoon className="h-4.5 w-4.5" />}
      </button>
    </header>
  );
}
