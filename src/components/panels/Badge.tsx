"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { IconTurn } from "@/components/icons";
import { useI18n } from "@/i18n/LanguageProvider";

/*
 * Name badge on a lanyard. The strap is a rope of points (Verlet integration) and the card is a
 * stiff rod at its end, so it falls in, swings, stretches and can be thrown. A click turns it over.
 * Sizes are in CSS px and match .badge-* in globals.css.
 */
const WIDTH = 288;
const REST = 96; // where the card's top edge hangs
const NAIL = -260; // the strap is fixed this far above the page, out of sight
const LINKS = 8;
const LINK = (REST - NAIL) / LINKS;
const ROD = 300; // from the clip to the card's centre of swing
const GRAVITY = 2600;
const STEP = 1 / 120;

type Point = { x: number; y: number; px: number; py: number; w: number }; // w: how easily it is moved

const point = (x: number, y: number, w: number): Point => ({ x, y, px: x, py: y, w });
const clamp = (v: number, limit: number) => Math.max(-limit, Math.min(limit, v));

const STRAIGHT = `M${WIDTH / 2} ${NAIL}V${REST}`;

export function Badge({ open }: { open: boolean }) {
  const { t } = useI18n();
  const [turned, setTurned] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const tilter = useRef<HTMLDivElement>(null);
  const strap = useRef<SVGSVGElement>(null);
  const grip = useRef<HTMLButtonElement>(null);
  const thrown = useRef(false);

  useEffect(() => {
    if (!open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = wrap.current!;
    const handle = grip.current!;
    const paths = strap.current!.querySelectorAll("path");

    const rope: Point[] = [];
    for (let i = 0; i <= LINKS; i++) {
      // Slack and bunched up above the page, ready to fall.
      rope.push(point(WIDTH / 2 + (i % 2 ? 14 : -14) + i * 5, NAIL - (i / LINKS) * 170, i ? 1 : 0));
    }
    rope[0].x = rope[0].px = WIDTH / 2;
    const clip = rope[LINKS];
    clip.w = 0.25;
    const tip = point(clip.x - 60, clip.y + ROD, 0.12);
    const all = [...rope, tip];

    let raf = 0;
    let last = 0;
    let spare = 0;
    let still = 0;
    let grab: { id: number; along: number; side: number; x: number; y: number; sx: number; sy: number } | null = null;
    // Lean towards the pointer: now and wanted, -1 to 1.
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };

    const pull = (a: Point, b: Point, length: number, slackAllowed: boolean) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      if (slackAllowed && d <= length) return;
      const k = (d - length) / d / (a.w + b.w);
      a.x += dx * k * a.w;
      a.y += dy * k * a.w;
      b.x -= dx * k * b.w;
      b.y -= dy * k * b.w;
    };

    const step = () => {
      for (const p of all) {
        if (!p.w) continue;
        const vx = (p.x - p.px) * 0.993;
        const vy = (p.y - p.py) * 0.993;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + GRAVITY * STEP * STEP;
      }
      for (let n = 0; n < 14; n++) {
        if (grab) {
          const ux = (tip.x - clip.x) / ROD;
          const uy = (tip.y - clip.y) / ROD;
          const dx = grab.x - (clip.x + ux * grab.along - uy * grab.side);
          const dy = grab.y - (clip.y + uy * grab.along + ux * grab.side);
          const share = Math.min(1, Math.max(0, grab.along / ROD));
          clip.x += dx * (1 - share) * 0.6;
          clip.y += dy * (1 - share) * 0.6;
          tip.x += dx * share * 0.6;
          tip.y += dy * share * 0.6;
        }
        for (let i = 0; i < LINKS; i++) pull(rope[i], rope[i + 1], LINK, true);
        pull(clip, tip, ROD, false);
      }
    };

    const draw = () => {
      const angle = Math.atan2(clip.x - tip.x, tip.y - clip.y);
      const speed = clip.x - clip.px;
      card.current!.style.transform = `translate(${clip.x - WIDTH / 2}px, ${clip.y - REST}px) rotate(${angle}rad)`;
      const s = tilter.current!.style;
      const rx = -lean.y * 9;
      const ry = lean.x * 12 + clamp(speed * 3, 24);
      s.setProperty("--rx", `${rx.toFixed(2)}deg`);
      s.setProperty("--ry", `${ry.toFixed(2)}deg`);
      // The foil answers to every way the card can turn.
      s.setProperty("--shine", ((ry + rx) / 40 + angle * 0.9).toFixed(3));

      let d = `M${rope[0].x} ${rope[0].y}`;
      for (let i = 1; i < LINKS; i++) {
        const a = rope[i];
        const b = rope[i + 1];
        d += `Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
      }
      d += `L${clip.x.toFixed(1)} ${clip.y.toFixed(1)}`;
      paths.forEach((path) => path.setAttribute("d", d));
    };

    const tick = (now: number) => {
      spare = Math.min(spare + (now - last) / 1000, 0.05);
      last = now;
      for (; spare >= STEP; spare -= STEP) step();
      const ease = 0.14;
      lean.x += (lean.tx - lean.x) * ease;
      lean.y += (lean.ty - lean.y) * ease;
      draw();
      const moving =
        Math.hypot(tip.x - tip.px, tip.y - tip.py) + Math.abs(lean.tx - lean.x) + Math.abs(lean.ty - lean.y);
      still = grab || moving > 0.02 ? 0 : still + 1;
      raf = still > 30 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      still = 0;
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    // The page may be zoomed to fit its height, so convert to the badge's own px.
    const local = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const scale = r.width / WIDTH;
      return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale] as const;
    };
    const onDown = (e: PointerEvent) => {
      thrown.current = false;
      if (e.button !== 0) return;
      const [x, y] = local(e);
      const ux = (tip.x - clip.x) / ROD;
      const uy = (tip.y - clip.y) / ROD;
      const dx = x - clip.x;
      const dy = y - clip.y;
      grab = { id: e.pointerId, along: dx * ux + dy * uy, side: -dx * uy + dy * ux, x, y, sx: x, sy: y };
      handle.setPointerCapture(e.pointerId);
      wake();
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e);
      if (grab?.id === e.pointerId) {
        if (Math.hypot(x - grab.sx, y - grab.sy) > 6) thrown.current = true;
        // Elastic: the further it is pulled, the less it follows.
        const dx = x - WIDTH / 2;
        const dy = y - NAIL;
        const reach = Math.hypot(dx, dy);
        const free = REST - NAIL + grab.along;
        const k = reach > free ? (free + (reach - free) * 0.35) / reach : 1;
        grab.x = WIDTH / 2 + dx * k;
        grab.y = NAIL + dy * k;
        lean.tx = lean.ty = 0;
      } else if (e.pointerType === "mouse") {
        const r = handle.getBoundingClientRect();
        lean.tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, 1);
        lean.ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, 1);
      }
      wake();
    };
    const onUp = (e: PointerEvent) => {
      if (grab?.id === e.pointerId) grab = null;
    };
    const onLeave = () => {
      lean.tx = lean.ty = 0;
      wake();
    };

    draw();
    // It lets go as the page settles.
    const fall = setTimeout(wake, 550);
    handle.addEventListener("pointerdown", onDown);
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
    handle.addEventListener("pointercancel", onUp);
    handle.addEventListener("pointerleave", onLeave);
    return () => {
      clearTimeout(fall);
      cancelAnimationFrame(raf);
      handle.removeEventListener("pointerdown", onDown);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      handle.removeEventListener("pointercancel", onUp);
      handle.removeEventListener("pointerleave", onLeave);
    };
  }, [open]);

  const [first, ...rest] = t.hero.name.split(" ");
  // Only the look of a button: the whole card is one (.badge-grip)
  const flip = (
    <span aria-hidden className="key badge-flip">
      <IconTurn className="h-3.5 w-3.5" />
      {t.about.badge.flip}
    </span>
  );
  return (
    <div ref={wrap} className="badge-drop">
      <svg ref={strap} aria-hidden className="badge-strap">
        <path d={STRAIGHT} stroke="var(--host)" strokeWidth="26" />
        <path id="badge-strap" d={STRAIGHT} stroke="rgb(255 255 255 / 0.22)" strokeWidth="21" />
        <path d={STRAIGHT} stroke="var(--host)" strokeWidth="19" />
        <text dy="4">
          <textPath href="#badge-strap" startOffset="100%" textAnchor="end">
            FURKAN KILIÇER{"\u2003\u2003"}FURKAN KILIÇER{"\u2003\u2003\u2002"}
          </textPath>
        </text>
      </svg>

      <div ref={card} className="badge-swing">
        <span aria-hidden className="badge-clip" />
        <div ref={tilter} className="badge-tilt">
          <div className={`badge-turn ${turned ? "is-turned" : ""}`}>
            <div className="badge-face" aria-hidden={turned}>
              {/* As it is: compressed a second time, skin and hair turn soft */}
              <Image
                src="/furkan.webp"
                alt={t.about.photoAlt}
                width={1024}
                height={1024}
                unoptimized
                loading={open ? "eager" : "lazy"}
                draggable={false}
                className="badge-photo"
              />
              <span aria-hidden className="badge-slot" />
              <span aria-hidden className="badge-seal">
                FK
              </span>
              <div className="badge-text">
                <p className="badge-name">
                  {first}
                  <br />
                  {rest.join(" ")}
                </p>
                <p className="mt-3 text-[0.9375rem] font-semibold leading-snug">{t.hero.role.split(" / ")[0]}</p>
                <p className="text-[0.9375rem] text-white/70">{t.hero.location}</p>
              </div>
              {flip}
              <span aria-hidden className="badge-foil" />
            </div>

            <div className="badge-face badge-back" aria-hidden={!turned}>
              <span aria-hidden className="badge-slot" />
              {/* eslint-disable-next-line @next/next/no-img-element -- a 3 KB SVG gains nothing from the optimizer */}
              <img src="/contact-qr.svg" alt={t.about.badge.qrAlt} width={208} height={208} loading="lazy" draggable={false} />
              <p className="mt-4 text-xl font-bold leading-tight">{t.about.badge.scan}</p>
              <p className="mt-auto text-[0.9375rem] font-semibold leading-snug">{t.hero.availability}</p>
              {flip}
              <span aria-hidden className="badge-foil" />
            </div>
          </div>
        </div>
        <button
          ref={grip}
          type="button"
          aria-pressed={turned}
          aria-label={t.about.badge.turn}
          onClick={() => {
            if (!thrown.current) setTurned(!turned);
            thrown.current = false;
          }}
          className="badge-grip"
        />
      </div>
    </div>
  );
}
