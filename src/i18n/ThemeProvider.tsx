"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export type Theme = "dark" | "light";

// A switch made by hand holds for this tab only, until the system changes its own theme.
const STORAGE_KEY = "theme";
const SYSTEM_DARK = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

// The <html> class (set by the boot script before paint) is the source of truth.
const read = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");
const system = (): Theme => (window.matchMedia(SYSTEM_DARK).matches ? "dark" : "light");

// The class changes a moment after the click, so a quick second click needs to know what was asked for.
let wanted: Theme | null = null;

/** The new theme opens as a circle from the theme button. */
function show(theme: Theme) {
  if (theme === (wanted ?? read())) return;
  wanted = theme;
  const apply = () => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    flushSync(() => listeners.forEach((l) => l()));
  };
  const button = document.querySelector("[data-theme-toggle]");
  if (!button || !document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return apply();
  }

  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(apply);

  // Browsers send clicks to <html> while a transition runs; without this a quick second click is lost.
  const onClick = (e: MouseEvent) => {
    const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (inside && e.target === document.documentElement) toggleTheme();
  };
  window.addEventListener("click", onClick);
  transition.finished.finally(() => window.removeEventListener("click", onClick));

  transition.ready.then(
    () =>
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(0.77, 0, 0.175, 1)", pseudoElement: "::view-transition-new(root)" },
      ),
    // Skipped (hidden tab, or switched again meanwhile): the theme itself has changed anyway.
    () => {},
  );
}

function toggleTheme() {
  const theme = (wanted ?? read()) === "dark" ? "light" : "dark";
  try {
    if (theme === system()) sessionStorage.removeItem(STORAGE_KEY);
    else sessionStorage.setItem(STORAGE_KEY, theme);
  } catch {}
  show(theme);
}

function onSystemChange() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {}
  show(system());
}

const subscribe = (l: () => void) => {
  const query = window.matchMedia(SYSTEM_DARK);
  if (!listeners.size) query.addEventListener("change", onSystemChange);
  listeners.add(l);
  return () => {
    listeners.delete(l);
    if (!listeners.size) query.removeEventListener("change", onSystemChange);
  };
};

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  return { theme, toggleTheme };
}
