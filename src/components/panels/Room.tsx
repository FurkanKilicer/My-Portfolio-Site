"use client";

import { useEffect, useRef, useState } from "react";
import { IconArrowRight, IconGrass } from "@/components/icons";
import type { Side } from "@/components/lawn/items";
import { closePanel } from "@/components/lawn/usePanel";
import { useI18n } from "@/i18n/LanguageProvider";

/** A page beside the lawn. It never moves itself: the world around it does. */
export function Room({
  open,
  rehearsed,
  side,
  title,
  children,
}: {
  open: boolean;
  /** Being drawn ahead of time, unseen */
  rehearsed?: boolean;
  side: Side;
  title: string;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const room = ref.current!;
    if (!open) return;
    room.scrollTo(0, 0);
    // The page is still off screen here; scrolling to it would fight the pan.
    room.focus({ preventScroll: true });

    // Rows run sideways, a mouse wheel does not. Each notch moves the goal and the row glides after it.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = 0;
    let at = 0;
    let goal = 0;
    const glide = (now: number) => {
      // Someone else moved the row (keys, touch, focus): let them.
      if (Math.abs(room.scrollLeft - at) > 2) {
        raf = 0;
        return;
      }
      // A frame's time can be earlier than the wheel event that asked for it.
      at += (goal - at) * (1 - Math.exp(-Math.max(0, now - last) / 110));
      last = now;
      if (Math.abs(goal - at) < 0.5) at = goal;
      room.scrollLeft = at;
      raf = at === goal ? 0 : requestAnimationFrame(glide);
    };
    const onWheel = (e: WheelEvent) => {
      const sideways = room.scrollWidth - room.clientWidth > room.scrollHeight - room.clientHeight;
      if (!sideways || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const column = (e.target as Element).closest("[data-column]");
      // A long column scrolls first; at its end the wheel moves the row again.
      const left = column ? (e.deltaY > 0 ? column.scrollHeight - column.clientHeight - column.scrollTop : column.scrollTop) : 0;
      if (left > 1) return;
      e.preventDefault();
      if (!raf) at = goal = room.scrollLeft;
      const end = room.scrollWidth - room.clientWidth;
      goal = Math.max(0, Math.min(end, goal + e.deltaY * (e.deltaMode === 1 ? 32 : 1)));
      if (calm.matches) {
        room.scrollLeft = goal;
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(glide);
      }
    };
    room.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      room.removeEventListener("wheel", onWheel);
    };
  }, [open]);

  // There are no scrollbars, so the page says which way it goes on: in words at first, then with an arrow, until its end.
  const [way, setWay] = useState<"right" | "down">("down");
  const [more, setMore] = useState(false);
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (!open) return;
    const room = ref.current!;
    const look = () => {
      const right = room.scrollWidth - room.clientWidth;
      const down = room.scrollHeight - room.clientHeight;
      const sideways = right > down;
      const at = sideways ? room.scrollLeft : room.scrollTop;
      setWay(sideways ? "right" : "down");
      setMore(Math.max(right, down) - at > 24);
      setMoved(at > 60);
    };
    // Also runs once at the start.
    const sizes = new ResizeObserver(look);
    sizes.observe(room);
    for (const child of room.children) sizes.observe(child);
    room.addEventListener("scroll", look, { passive: true });
    return () => {
      sizes.disconnect();
      room.removeEventListener("scroll", look);
    };
  }, [open]);

  const goOn = () => {
    const room = ref.current!;
    room.scrollBy({
      left: way === "right" ? room.clientWidth * 0.6 : 0,
      top: way === "down" ? room.clientHeight * 0.7 : 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };
  const hint = way === "right" ? t.lawn.scrollRight : t.lawn.scrollDown;

  return (
    <>
      <section ref={ref} tabIndex={-1} inert={rehearsed} aria-label={title} data-at={side} data-moved={moved || undefined} className={`room ${open ? "is-open" : rehearsed ? "is-rehearsed" : ""}`}>
        <button type="button" onClick={closePanel} aria-label={t.lawn.close} className="room-back press">
          <IconGrass className="h-8 w-8" />
          <span aria-hidden="true" className="room-tip">
            {t.lawn.close}
          </span>
        </button>
        {children}
      </section>
      <div data-at={side} className={`room-hint ${open && more ? "is-open" : ""}`}>
        <button type="button" aria-label={hint} data-to={way} onClick={goOn} className={`key is-ink touch ${moved ? "is-short" : ""}`}>
          <span className="hint-words">{hint}</span>
          <IconArrowRight className="h-4 w-4" />
        </button>
      </div>
    </>
  );
}
