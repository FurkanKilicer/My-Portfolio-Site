"use client";

import { useState } from "react";
import { IconArrowRight, IconArrowUpRight } from "@/components/icons";
import { Devices } from "@/components/panels/Devices";
import { TOOLS } from "@/components/panels/expertise-data";
import { Mark } from "@/components/panels/Mark";
import { useReading } from "@/components/panels/useReading";
import { useI18n } from "@/i18n/LanguageProvider";
import type { Messages } from "@/i18n/messages";

type Item = Messages["products"]["items"][number];

/** The toys in the lawn's crate, a colour for every year. */
const COLOURS = ["#3f51ff", "var(--dashboard)", "var(--cart)", "var(--catalog)", "#ff8fc0"];

/** "" for work that goes on ("2024 — Present"), otherwise the year it ended. */
const endOf = ({ period }: Item) => {
  const years = period.match(/\d{4}/g)!;
  return years.length === 1 && period.includes("—") ? "" : years.at(-1)!;
};
/** Projects with both pictures lead their year; confidential ones come last. */
const rank = (item: Item) => ("overlay" in item ? 2 : "mobile" in item ? 0 : 1);

/** Newest first, what still goes on before everything else. */
const byYear = (items: Item[]) =>
  [...new Set(items.map(endOf))]
    .sort((a, b) => Number(b || Infinity) - Number(a || Infinity))
    .map((year, i) => ({
      year,
      colour: COLOURS[i % COLOURS.length],
      items: items.filter((item) => endOf(item) === year).sort((a, b) => rank(a) - rank(b)),
    }));

type Year = ReturnType<typeof byYear>[number];

/** The lawn's crate with a sleeve for every project; the projects pass beside it, year by year. */
export function Projects({ open, pictures }: { open: boolean; pictures: boolean }) {
  const { t } = useI18n();
  const p = t.products;
  const years = byYear(p.items);
  const { ref, current, goTo } = useReading(open, ".xp-job", 0, true);
  // The project under the pointer, in the crate or beside it, stands out in both places.
  const [hot, setHot] = useState("");
  const point = (slug: string) => ({ onPointerEnter: () => setHot(slug), onPointerLeave: () => setHot("") });

  return (
    <div ref={ref} className="room-row xp" style={{ "--parts": years.length } as React.CSSProperties}>
      <div className="xp-side">
        <h2 className="xp-title">{p.title}</h2>
        <Crate years={years} current={Math.max(0, current)} hot={hot} point={point} onPick={(i) => goTo(i, ".work")} />
      </div>
      {years.map(({ year, colour, items }) => (
        <section key={year} className="xp-job year" style={{ "--tone": colour } as React.CSSProperties}>
          <h3 className="xp-head xp-role">{year || p.ongoingLabel}</h3>
          <ul className="works">
            {items.map((item, i) => (
              <li key={item.slug} className={`work ${hot === item.slug ? "is-hot" : ""}`}>
                <a href={`#${item.slug}`} {...point(item.slug)}>
                  <span className="xp-devices">{pictures ? <Devices item={item} wide={i === 0} /> : null}</span>
                  <span className="work-text">
                    <b>{item.name}</b>
                    <span>{item.tagline}</span>
                    <span className="text-dim">{item.period}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// ---- The crate ----

const STEP = 17;

function Crate({
  years,
  current,
  hot,
  point,
  onPick,
}: {
  years: Year[];
  current: number;
  hot: string;
  point: (slug: string) => { onPointerEnter: () => void; onPointerLeave: () => void };
  onPick: (i: number) => void;
}) {
  const sleeves = years.flatMap(({ items, colour }, year) => items.map((item) => ({ item, colour, year })));
  const rows = Math.ceil(sleeves.length / 2);
  const rim = 18 + rows * STEP;
  return (
    <svg aria-hidden viewBox={`0 0 320 ${rim + 98}`} className="crate">
      <rect x="12" y={rim - 6} width="296" height="96" className="crate-inside" />
      {/* Two stacks, from the back of the crate to its front. */}
      {sleeves.map(({ item, colour, year }, i) => {
        const row = i % rows;
        const back = (rows - 1 - row) * 0.9;
        const x = i < rows ? 18 + back : 163;
        return (
          <g
            key={item.slug}
            {...point(item.slug)}
            onClick={() => onPick(i)}
            style={{ "--tone": colour, "--row": row } as React.CSSProperties}
            className={`sleeve ${current === year ? "is-current" : ""} ${hot === item.slug ? "is-hot" : ""}`}
          >
            {/* Put back by hand: none stands quite straight. */}
            <g transform={`translate(${x} ${14 + row * STEP}) rotate(${(((i * 7) % 5) - 2) * 0.22})`}>
              <rect width={139 - back} height={rim + 60 - row * STEP} rx="3" />
              <text x="9" y="9.5">
                {item.name}
              </text>
            </g>
          </g>
        );
      })}
      <g className="crate-front">
        <path d={`M12 ${rim + 4}h16v90h-16zM292 ${rim + 4}h16v90h-16z`} className="crate-post" />
        {[rim, rim + 48].map((y) => (
          <g key={y}>
            <rect x="4" y={y} width="312" height="42" rx="5" className="crate-slat" />
            <rect x="7" y={y + 2} width="306" height="3" rx="1.5" className="crate-edge" />
            {[20, 300].map((x) => (
              <circle key={x} cx={x} cy={y + 21} r="3" className="crate-nail" />
            ))}
          </g>
        ))}
        <rect x="125" y={rim + 13} width="70" height="17" rx="8.5" className="crate-grip" />
      </g>
    </svg>
  );
}

// ---- One project ----

const lookOf = (name: string) => TOOLS[name] ?? Object.values(TOOLS).find((tool) => tool.stack?.[0] === name);

export function Project({ item }: { item: Item }) {
  const { t } = useI18n();
  const p = t.products;
  const years = byYear(p.items);
  const all = years.flatMap((year) => year.items);
  const next = all[(all.indexOf(item) + 1) % all.length];
  return (
    <div className="room-body" style={{ "--tone": years.find((year) => year.items.includes(item))!.colour } as React.CSSProperties}>
      <header>
        <h2 className="xp-role">{item.name}</h2>
        <p className="mt-4 text-dim">
          {item.role}, {item.company}, {item.period}
        </p>
      </header>
      <div className="work-top">
        <div className="work-shot">
          <Devices item={item} large />
        </div>
        <div>
          <p className="xp-lead">{item.tagline}</p>
          <p className="mt-4 text-pretty leading-7">{item.overview}</p>
          {"url" in item && item.url ? (
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="button mt-6 gap-1 rounded-full bg-host text-white">
              {p.visitSiteCta}
              <IconArrowUpRight className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </div>
      <ul className="kit-tools">
        {item.stack.map((name) => {
          const { mark, colour } = lookOf(name) ?? { mark: "parts", colour: "#3f51ff" };
          return (
            <li key={name} className="tool">
              <Mark mark={mark} colour={colour} drawn />
              <span>{name}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-14 grid max-w-5xl gap-10 md:grid-cols-2">
        {[
          { title: p.workedOnLabel, items: item.workedOn },
          { title: p.contributionsLabel, items: item.contributions },
        ].map((list) => (
          <div key={list.title}>
            <h3 className="xp-label">{list.title}</h3>
            <ul className="xp-list">
              {list.items.map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <nav aria-label={p.title} className="work-next">
        <a href={`#${next.slug}`}>
          <span className="text-dim">{p.nextLabel}</span>
          <b className="xp-role">
            {next.name} <IconArrowRight className="inline h-[0.6em] w-[0.6em]" />
          </b>
        </a>
        <a href="#projects" className="work-all">
          {p.title}
        </a>
      </nav>
    </div>
  );
}
