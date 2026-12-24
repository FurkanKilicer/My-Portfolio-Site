import { useSyncExternalStore } from "react";

// The URL hash says which page is open, so pages can be linked to and Back works.
const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

export const usePanel = () => useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");

export function closePanel() {
  if (!window.location.hash) return;
  history.pushState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}
