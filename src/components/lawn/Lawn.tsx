"use client";

import { useEffect, useRef, useState } from "react";
import { LAWN_ITEMS, type Side } from "@/components/lawn/items";
import { closePanel, openPanel } from "@/components/lawn/usePanel";
import { useI18n } from "@/i18n/LanguageProvider";

type LawnHandle = Awaited<ReturnType<typeof import("./scene").createLawn>>;

/** One screen of 3D grass. Without WebGL the same links and name stay on a plain green page. */
export function Lawn({ side, current }: { side: Side | null; current: string }) {
  const { t, locale } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const nav = useRef<HTMLElement>(null);
  const lawn = useRef<LawnHandle | null>(null);
  const latestSide = useRef(side);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
      if (cancelled || connection?.saveData) return;
      try {
        // The lawn is mown from the real letters, so their font has to be there first.
        const [{ createLawn }] = await Promise.all([import("./scene"), document.fonts.ready]);
        if (cancelled || !canvas.current) return;
        const handle = await createLawn({
          canvas: canvas.current,
          heading: heading.current!,
          labels: [...nav.current!.querySelectorAll("a")],
          onOpen: openPanel,
          onHome: closePanel,
        });
        if (cancelled) return handle.dispose();
        lawn.current = handle;
        handle.setSide(latestSide.current, true);
        setReady(true);
      } catch {
        // No WebGL: the page below already works without it.
      }
    };

    // Three.js waits until the page has loaded and the main thread is free.
    const whenIdle = () => {
      // Safari has no requestIdleCallback.
      if ("requestIdleCallback" in window) window.requestIdleCallback(load, { timeout: 1500 });
      else setTimeout(load, 200);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", whenIdle);
      lawn.current?.dispose();
      lawn.current = null;
    };
  }, []);

  useEffect(() => {
    latestSide.current = side;
    lawn.current?.setSide(side);
  }, [side]);

  return (
    <div className="lawn">
      <canvas
        ref={canvas}
        aria-hidden
        // The browser would take focus away from the page a tap has just opened.
        onMouseDown={(e) => e.preventDefault()}
        className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-500 ${ready ? "" : "opacity-0"}`}
      />

      <div className="pointer-events-none absolute inset-x-0 top-[13%] px-4 text-center md:top-[47%] md:-translate-y-1/2">
        <h1
          ref={heading}
          className={`display text-[16.5vw] text-mown transition-opacity duration-500 md:text-[min(10.4vw,24vh)] ${
            ready ? "opacity-0" : ""
          }`}
        >
          {t.hero.name.split(" ").map((word) => (
            <span key={word}>
              <span data-word className="inline-block">
                {word}
              </span>{" "}
            </span>
          ))}
        </h1>
        <p className="lawn-text mt-[1.2vh] text-[3.6vw] font-bold md:mt-[2vh] md:text-2xl">{t.hero.role}</p>
      </div>

      <nav ref={nav} aria-label={t.lawn.nav}>
        {LAWN_ITEMS.map(({ id, desktop, mobile }) => (
          <a
            key={id}
            href={`#${id}`}
            draggable={false}
            aria-current={id === current ? "page" : undefined}
            className={`lawn-label ${ready ? "is-pinned" : ""}`}
            style={
              {
                "--x": `${desktop[0] * 100}%`,
                "--y": `${desktop[1] * 100}%`,
                "--mx": `${mobile[0] * 100}%`,
                "--my": `${mobile[1] * 100}%`,
              } as React.CSSProperties
            }
          >
            {t.lawn.labels[id]}
          </a>
        ))}
      </nav>

      {ready && !side ? (
        <p key={locale} className="lawn-text pointer-events-none absolute left-6 top-6 hidden font-semibold md:block">
          {t.lawn.hint}
        </p>
      ) : null}
    </div>
  );
}
