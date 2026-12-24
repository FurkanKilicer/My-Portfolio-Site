"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { IconArrowRight, IconArrowUpRight, IconDownload, IconGitHub, IconLinkedIn, IconMail, IconPhone } from "@/components/icons";
import { Badge } from "@/components/panels/Badge";
import { Devices } from "@/components/panels/Devices";
import { CV_URL, FEATURED, FILMS, LOGOS } from "@/components/panels/about-data";
import { useI18n } from "@/i18n/LanguageProvider";

/** One long row, from who to what they like. Personal entries come from about-data.ts. */
export function About({ open }: { open: boolean }) {
  const { t } = useI18n();
  const a = t.about;
  return (
    <div className="room-row about">
      <Badge open={open} />
      <section className="room-col about-intro">
        <h2 className="about-title">{a.title}</h2>
        {a.paragraphs.map((p) => (
          <p key={p} className="text-pretty text-lg leading-8">
            {p}
          </p>
        ))}
      </section>
      <Contact />
      <Path />
      <Featured />
      <Films open={open} />
    </div>
  );
}

function Contact() {
  const { t } = useI18n();
  const s = t.social;
  const c = t.about.contact;
  // The colour that fills a tile under the pointer: that of the shape behind it.
  const tiles = [
    { name: c.email, value: s.email, href: `mailto:${s.email}`, Icon: IconMail, fill: "var(--catalog)" },
    { name: "LinkedIn", value: "furkan-kilicer", href: s.linkedin, Icon: IconLinkedIn, fill: "var(--host)", on: "#fff" },
    { name: "GitHub", value: "furkan-kilicer", href: s.github, Icon: IconGitHub, fill: "var(--cart)" },
    { name: c.phone, value: s.phone, href: s.phoneHref, Icon: IconPhone, fill: "var(--dashboard)" },
  ];
  const cv = (
    <>
      <IconDownload className="h-6 w-6" />
      <b className="text-lg">{c.cv}</b>
      <span className="ml-auto">{CV_URL ? c.open : c.soon}</span>
    </>
  );
  return (
    <section className="room-col about-contact">
      <span aria-hidden className="glass-shapes">
        <i />
        <i />
        <i />
      </span>
      <h3 className="about-label">{c.title}</h3>
      {CV_URL ? (
        <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="tile-cv glass press flood">
          {cv}
        </a>
      ) : (
        <p className="tile-cv glass">{cv}</p>
      )}
      <ul className="grid flex-1 grid-cols-2 gap-3">
        {tiles.map(({ name, value, href, Icon, fill, on }) => {
          const external = href.startsWith("https");
          return (
            <li key={name}>
              <a href={href} className="tile glass press flood" style={{ "--fill": fill, "--on": on } as React.CSSProperties} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <span className="tile-icon">
                  <Icon className="h-5 w-5" />
                </span>
                {external ? <IconArrowUpRight className="tile-arrow absolute right-4 top-4 h-5 w-5" /> : null}
                <b className="mt-auto text-lg leading-tight">{name}</b>
                <span className="text-sm [overflow-wrap:anywhere]">
                  {value.split("@").map((part, i) => (i ? <span key={part} className="inline-block">@{part}</span> : part))}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Path() {
  const { t } = useI18n();
  const p = t.about.path;
  const all = t.experience.items.map((item, i) => {
    const from = Math.floor(item.from);
    const to = Math.floor(item.to);
    return {
      name: item.company.split(" | ")[0],
      detail: item.role,
      // The job that goes on says so, in the word its period ends with
      years: i === 0 ? `${from} – ${item.period.split(" ").at(-1)}` : from === to ? `${from}` : `${from}–${to}`,
      now: i === 0,
      volunteer: "volunteer" in item,
    };
  });
  const [school, ...rest] = p.entries;
  const list = (rows: { name: string; detail: string; years: string; mark?: string; now?: boolean }[]) => (
    <ul>
      {rows.map((row) => {
        const logo = LOGOS[row.name.split(" ")[0]];
        return (
          <li key={row.name + row.detail} className="path-row">
            <span aria-hidden className="path-logo">
              {logo ? <Image src={logo} alt="" width={96} height={96} /> : (row.mark ?? row.name[0])}
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-lg leading-snug">{row.name}</b>
              <span className="block leading-snug text-dim">{row.detail}</span>
              {row.now ? <span className="work-status is-active font-semibold tabular-nums">{row.years}</span> : null}
            </span>
            {row.now ? null : <span className="shrink-0 tabular-nums text-dim">{row.years}</span>}
          </li>
        );
      })}
    </ul>
  );
  return (
    <section className="room-col about-path">
      <h3 className="about-label">{p.work}</h3>
      {list(all.filter((item) => !item.volunteer))}
      <h3 className="about-label mt-5">{p.education}</h3>
      {list([school, ...all.filter((item) => item.volunteer), ...rest])}
      <a href="#experience" className="mt-1 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
        {p.more}
      </a>
    </section>
  );
}

/** Panels in the toys' colours: the one under the pointer or keyboard focus opens, the others stay narrow beside it. Scrolling past opens them in turn. */
function Featured() {
  const { t } = useI18n();
  const [shown, setShown] = useState(FEATURED[0].slug);
  const list = useRef<HTMLUListElement>(null);
  const scrolled = useRef(0);

  useEffect(() => {
    const el = list.current!;
    const room = el.closest<HTMLElement>(".room")!;
    let turn = 0;
    const look = (e: Event) => {
      scrolled.current = e.timeStamp;
      const box = el.getBoundingClientRect();
      const view = room.getBoundingClientRect();
      const right = room.scrollWidth - room.clientWidth;
      const down = room.scrollHeight - room.clientHeight;
      const [at, end, size, middle] =
        right > down
          ? [room.scrollLeft, right, view.width, box.left - view.left + box.width / 2]
          : [room.scrollTop, down, view.height, box.top - view.top + box.height / 2];
      // From when their middle is at three quarters of the page to when it is at one quarter, or the page ends.
      const from = Math.max(0, at + middle - size * 0.75);
      const to = Math.min(end, at + middle - size * 0.25);
      const next = Math.max(0, Math.min(FEATURED.length - 1, Math.floor(((at - from) / Math.max(1, to - from)) * FEATURED.length)));
      if (next === turn) return;
      turn = next;
      // What the keyboard is on stays open.
      if (!el.querySelector(":focus-visible")) setShown(FEATURED[next].slug);
    };
    room.addEventListener("scroll", look, { passive: true });
    return () => room.removeEventListener("scroll", look);
  }, []);

  // Panels also pass under a pointer that lies still, and a hand on the wheel is never quite still.
  const point = (e: React.PointerEvent, slug: string) => {
    if ((e.movementX || e.movementY) && e.timeStamp - scrolled.current > 250) setShown(slug);
  };

  return (
    <section className="room-col about-featured">
      <h3 className="about-label">{t.about.personal.featured}</h3>
      <ul ref={list} className="picks">
        {FEATURED.map(({ slug, colour, on }) => {
          const item = t.products.items.find((product) => product.slug === slug)!;
          return (
            <li
              key={slug}
              className={`pick ${shown === slug ? "is-shown" : ""}`}
              style={{ "--fill": colour, "--on": on } as React.CSSProperties}
            >
              <a href={`#${slug}`} onPointerMove={(e) => point(e, slug)} onFocus={() => setShown(slug)}>
                {/* One of the two names is hidden: this one on a phone, the other where panels open */}
                <b className="pick-spine">{item.name}</b>
                <span className="pick-body">
                  <span className="pick-devices">
                    <Devices item={item} />
                  </span>
                  <span className="pick-text">
                    <b>{item.name}</b>
                    <span>{item.tagline}</span>
                  </span>
                  <span className="pick-go">
                    <IconArrowRight className="h-5 w-5" />
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <a href="#projects" className="mt-5 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
        {t.about.personal.allProjects.replace("{count}", String(t.products.items.length))}
      </a>
    </section>
  );
}

const PASS = 12_000; // ms for one poster to flow through
const REST = 8_000; // ms it stands still after somebody moved it

/** The posters flow down without end. A mouse drag, the wheel, arrow keys and a click move them by hand; then they rest a while. */
function Films({ open }: { open: boolean }) {
  const { t } = useI18n();
  const p = t.about.personal;
  const [{ current, picked }, setShown] = useState({ current: 0, picked: false });
  const frame = useRef<HTMLButtonElement>(null);
  const roll = useRef<HTMLSpanElement>(null);
  const place = useRef(0);
  const film = FILMS[current];

  useEffect(() => {
    if (!open) return;
    const box = frame.current!;
    const count = FILMS.length;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // In posters: 1.5 is halfway from the second to the third. Coming back, they go on from where they were.
    let at = place.current;
    let shown = Math.round(at) % count;
    let goal: { from: number; to: number; start: number; ms: number } | null = null;
    let grab: { id: number; y: number; at: number; lastY: number; lastTime: number; speed: number; moving: boolean } | null = null;
    let dragged = false;
    let held = false;
    let rest = 0; // until when
    let last = 0;
    let raf = 0;

    const draw = () => {
      const here = ((at % count) + count) % count;
      place.current = here;
      roll.current!.style.transform = `translateY(${(here - count) * 100}%)`;
      // The name is that of the poster that fills most of the frame
      const now = Math.round(here) % count;
      if (now === shown) return;
      shown = now;
      setShown({ current: now, picked: !!(goal || grab) });
    };
    const tick = (now: number) => {
      const passed = Math.min(100, now - last);
      last = now;
      if (goal) {
        const part = Math.min(1, Math.max(0, now - goal.start) / goal.ms);
        at = goal.from + (goal.to - goal.from) * (1 - (1 - part) ** 3);
        draw();
        if (part === 1) {
          goal = null;
          rest = now + REST;
        }
      } else if (!grab && !held && !still && now > rest) {
        at += passed / PASS;
        draw();
      }
      raf = requestAnimationFrame(tick);
    };
    const go = (to: number, ms: number) => {
      goal = { from: at, to, start: performance.now(), ms: still ? 1 : ms };
    };
    // The next whole poster that way; one that is nearly there does not count
    const step = (way: 1 | -1) => go(goal ? goal.to + way : way > 0 ? Math.ceil(at + 0.25) : Math.floor(at - 0.25), 500);

    const onDown = (e: PointerEvent) => {
      dragged = false;
      // A finger scrolls the page, also over the posters
      if (e.button !== 0 || e.pointerType === "touch") return;
      goal = null;
      grab = { id: e.pointerId, y: e.clientY, at, lastY: e.clientY, lastTime: e.timeStamp, speed: 0, moving: false };
    };
    const onMove = (e: PointerEvent) => {
      if (grab?.id !== e.pointerId) return;
      if (!grab.moving) {
        if (Math.abs(e.clientY - grab.y) < 6) return;
        // From here on it is a drag, not a click
        grab.moving = dragged = true;
        grab.y = e.clientY;
        box.setPointerCapture(e.pointerId);
      }
      const passed = e.timeStamp - grab.lastTime;
      if (passed > 0) grab.speed = (e.clientY - grab.lastY) / passed;
      grab.lastY = e.clientY;
      grab.lastTime = e.timeStamp;
      at = grab.at + (e.clientY - grab.y) / roll.current!.getBoundingClientRect().height;
      draw();
    };
    const onUp = (e: PointerEvent) => {
      if (grab?.id !== e.pointerId) return;
      const { moving, speed, lastTime } = grab;
      grab = null;
      if (!moving) return;
      // A flick goes on to the next poster, a slow drag settles on the nearest
      const flick = e.type === "pointerup" && e.timeStamp - lastTime < 80 && Math.abs(speed) > 0.35;
      go(flick ? (speed > 0 ? Math.ceil(at) : Math.floor(at)) : Math.round(at), 350);
    };
    const onClick = () => {
      if (!dragged) step(1);
      dragged = false;
    };
    const onEnter = () => (held = true);
    const onLeave = () => (held = false);
    const onFocus = () => (held = box.matches(":focus-visible"));
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      step(e.key === "ArrowUp" ? 1 : -1);
    };

    // A page that is being scrolled goes on scrolling; the wheel is for the posters when it starts on them.
    const room = box.closest(".room")!;
    let paged = -Infinity;
    let wheeled = -Infinity;
    let stepped = -Infinity;
    const onPage = () => (paged = performance.now());
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || now - paged < 300) return;
      e.preventDefault();
      e.stopPropagation();
      // One poster for one move, also when a trackpad keeps sending; a long one goes on
      const fresh = now - wheeled > 150 || now - stepped > 900;
      wheeled = now;
      if (fresh) {
        stepped = now;
        step(e.deltaY > 0 ? -1 : 1);
      }
    };

    // Nothing runs while the posters are out of sight
    const sight = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = entry.isIntersecting ? requestAnimationFrame(tick) : 0;
    });
    sight.observe(box);
    const off = new AbortController();
    const { signal } = off;
    box.addEventListener("pointerdown", onDown, { signal });
    box.addEventListener("pointermove", onMove, { signal });
    box.addEventListener("pointerup", onUp, { signal });
    box.addEventListener("pointercancel", onUp, { signal });
    box.addEventListener("pointerenter", onEnter, { signal });
    box.addEventListener("pointerleave", onLeave, { signal });
    box.addEventListener("focus", onFocus, { signal });
    box.addEventListener("blur", onLeave, { signal });
    box.addEventListener("click", onClick, { signal });
    box.addEventListener("keydown", onKey, { signal });
    box.addEventListener("wheel", onWheel, { signal, passive: false });
    room.addEventListener("scroll", onPage, { signal, passive: true });
    return () => {
      off.abort();
      sight.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [open]);

  return (
    <section className="room-col about-films">
      <h3 className="about-label">{p.films}</h3>
      <button ref={frame} type="button" aria-label={p.nextFilm} className="lightbox">
        {/* From the bottom up, with the first one again on top, so the end runs into the start */}
        <span ref={roll} className="lightbox-roll">
          {[FILMS[0], ...FILMS.toReversed()].map((f, i) => (
            <span key={i} className="poster">
              <Image src={f.image} alt="" fill sizes="320px" draggable={false} className="object-cover" />
            </span>
          ))}
        </span>
      </button>
      <p aria-live={picked ? "polite" : "off"} className="mt-4 flex items-baseline gap-3">
        <b className="text-xl leading-snug">{film.title}</b>
        <span className="text-dim">{film.year}</span>
        <span className="ml-auto tabular-nums text-dim">
          {current + 1}/{FILMS.length}
        </span>
      </p>
    </section>
  );
}
