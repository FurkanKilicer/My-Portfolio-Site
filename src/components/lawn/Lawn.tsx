"use client";

import { useEffect, useRef, useState } from "react";
import { LAWN_ITEMS, type Side } from "@/components/lawn/items";
import { IconArrowRight } from "@/components/icons";
import { closePanel } from "@/components/lawn/usePanel";
import { useI18n } from "@/i18n/LanguageProvider";

type LawnHandle = Awaited<ReturnType<typeof import("./scene").createLawn>>;

/** One screen of 3D grass. Without WebGL the same links and name stay on a plain green page. */
/** `lost` is the address of the home page: the lawn then says 404 and its toys lead back there. */
export function Lawn({ side, current, lost }: { side: Side | null; current: string; lost?: string }) {
  const { t, locale } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const nav = useRef<HTMLElement>(null);
  const lawn = useRef<LawnHandle | null>(null);
  const latestSide = useRef(side);
  const [ready, setReady] = useState(false);
  const [plain, setPlain] = useState(false); // there will be no 3D

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
      if (cancelled) return;
      if (connection?.saveData) return setPlain(true);
      try {
        // Side by side with Three.js, not after it
        const toys = fetch("/toys.bin");
        toys.catch(() => {}); // reported where it is awaited
        // The lawn is mown from the real letters, so their font has to be there first.
        const [{ createLawn }] = await Promise.all([import("./scene"), document.fonts.ready]);
        if (cancelled || !canvas.current) return;
        const handle = await createLawn({
          canvas: canvas.current,
          heading: heading.current!,
          labels: [...nav.current!.querySelectorAll("a")],
          toys,
          // A toy is its label's link
          onOpen: (id) => nav.current?.querySelector<HTMLElement>(`a[href$="#${id}"]`)?.click(),
          onHome: closePanel,
        });
        if (cancelled) return handle.dispose();
        lawn.current = handle;
        handle.setSide(latestSide.current, true);
        setReady(true);
      } catch {
        // No WebGL: the page below already works without it.
        setPlain(true);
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
        className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-200 ${ready ? "" : "opacity-0"}`}
      />

      <div className={`pointer-events-none absolute inset-x-0 px-4 text-center md:top-[47%] md:-translate-y-1/2 ${lost ? "top-[14%]" : "top-[13%]"}`}>
        {/* The flat name wipes in, and is wiped away again where the mower has cut it into the grass */}
        <div
          className={`name-box ${ready ? "name-out" : ""} ${
            lost ? "text-[min(34vw,19vh)] md:text-[min(16vw,23vh)]" : "text-[16.5vw] md:text-[min(10.4vw,24vh)]"
          }`}
        >
          <h1
            ref={heading}
            className="display name-in text-mown"
          >
            {(lost ? t.notFound.code : t.hero.name).split(" ").map((word) => (
              <span key={word}>
                <span data-word className="inline-block">
                  {word}
                </span>{" "}
              </span>
            ))}
          </h1>
        </div>
        {/* Goes with the name, which is grown over beside a page: sliding from one side to the other crosses the lawn */}
        <p
          className={`lawn-text name-in is-second mt-[1.2vh] text-[3.6vw] font-bold transition-opacity duration-300 md:mt-[2vh] md:text-2xl ${side ? "opacity-0" : ""}`}
        >
          {lost ? t.notFound.title : t.hero.role}
        </p>
        {lost ? (
          <p className="lawn-text mx-auto mt-1 max-w-[19rem] text-balance text-sm font-semibold [@media(max-height:620px)]:hidden md:max-w-none md:text-base">
            {t.notFound.summary}
          </p>
        ) : null}
      </div>

      <nav ref={nav} aria-label={t.lawn.nav}>
        {LAWN_ITEMS.map(({ id, desktop, mobile }) => (
          <a
            key={id}
            href={`${lost ?? ""}#${id}`}
            draggable={false}
            aria-current={id === current ? "page" : undefined}
            className={`key lawn-label ${ready ? "is-pinned" : plain ? "" : "is-waiting"}`}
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

      {lost ? (
        <a href={lost} className="key absolute left-3 top-3 flex h-11 items-center gap-2 px-4 text-sm font-bold sm:left-5 sm:top-4 md:h-9 [@media(min-width:640px)_and_(max-height:480px)]:left-[24%]">
          <IconArrowRight className="h-4 w-4 rotate-180" />
          {t.notFound.home}
        </a>
      ) : ready && !side ? (
        <p key={locale} className="lawn-text pointer-events-none absolute left-6 top-6 hidden font-semibold md:block">
          {t.lawn.hint}
        </p>
      ) : null}
    </div>
  );
}
