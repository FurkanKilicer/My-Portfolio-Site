import { useEffect, useRef, useState } from "react";

/**
 * For pages where something drawn stays put while the parts of the page pass beside it.
 * Says which part is being read (-1 until the page has arrived) and scrolls to one.
 * `beside`: short parts, so the one right next to the drawing counts, not the one in the middle.
 */
export function useReading(open: boolean, selector: string, wait = 0, beside = false) {
  const ref = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    if (!open) return;
    const room = ref.current!.closest<HTMLElement>(".room")!;
    const read = () => {
      const parts = [...ref.current!.querySelectorAll(selector)].map((part) => part.getBoundingClientRect());
      const box = room.getBoundingClientRect();
      const sideways = parts[1].left > parts[0].left + 1;
      const [at, end] = sideways
        ? [room.scrollLeft, room.scrollWidth - room.clientWidth]
        : [room.scrollTop, room.scrollHeight - room.clientHeight];
      const from = beside ? ref.current!.querySelector(".xp-side")!.getBoundingClientRect().right + box.width * 0.12 : box.left + box.width * 0.55;
      const line = sideways ? from : box.top + box.height * 0.45;
      const passed = parts.filter((part) => (sideways ? part.left : part.top) < line).length;
      setCurrent(at > 0 && at >= end - 2 ? parts.length - 1 : Math.max(0, passed - 1));
    };
    const first = setTimeout(read, wait);
    room.addEventListener("scroll", read, { passive: true });
    return () => {
      clearTimeout(first);
      room.removeEventListener("scroll", read);
    };
  }, [open, selector, wait, beside]);

  const goTo = (i: number, what = selector) =>
    ref.current!.querySelectorAll(what)[i].scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
      inline: "start",
    });

  return { ref, current, goTo };
}
