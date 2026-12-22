import { useSyncExternalStore } from "react";

// The URL hash says which page is open, so pages can be linked to and Back works.
const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

export const usePanel = () => useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");

export function openPanel(id: string) {
  window.location.hash = id;
}

export function closePanel() {
  if (!window.location.hash) return;
  history.pushState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

const NARROW = "(max-width: 47.99rem)";
const subscribeNarrow = (listener: () => void) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};

export const useNarrow = () =>
  useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);
