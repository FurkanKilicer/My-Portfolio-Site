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

/** The toys in the lawn's crate, a colour for every group. */
const COLOURS = ["#3f51ff", "var(--dashboard)", "var(--cart)", "var(--catalog)", "#ff8fc0"];

/** Projects with both pictures lead their group; confidential ones come last. */
const rank = (item: Item) => ("overlay" in item ? 2 : "mobile" in item ? 0 : 1);

type GroupKey = keyof Messages["products"]["groups"];

/** In the order of `products.groups` in the locales. */
const groupsOf = ({ groups, items }: Messages["products"]) =>
  (Object.keys(groups) as GroupKey[]).map((key, i) => ({
    key,
    title: groups[key],
    colour: COLOURS[i % COLOURS.length],
    items: items.filter((item) => item.group === key).sort((a, b) => rank(a) - rank(b)),
  }));

type Group = ReturnType<typeof groupsOf>[number];

/** The lawn's crate with a sleeve for every project; the projects pass beside it, group by group. */
export function Projects({ open, pictures }: { open: boolean; pictures: boolean }) {
  const { t } = useI18n();
  const p = t.products;
  const groups = groupsOf(p);
  const { ref, current, goTo } = useReading(open, ".xp-job", 0, true);
  // The project under the pointer, in the crate or beside it, stands out in both places.
  const [hot, setHot] = useState("");
  const point = (slug: string) => ({ onPointerEnter: () => setHot(slug), onPointerLeave: () => setHot("") });

  return (
    <div ref={ref} className="room-row xp" style={{ "--parts": groups.length } as React.CSSProperties}>
      <div className="xp-side">
        <h2 className="xp-title">{p.title}</h2>
        <Crate groups={groups} current={Math.max(0, current)} hot={hot} point={point} onPick={(i) => goTo(i, ".work")} />
      </div>
      {groups.map(({ key, title, colour, items }) => (
        <section key={key} className="xp-job year" style={{ "--tone": colour } as React.CSSProperties}>
          <h3 className="xp-head xp-role">{title}</h3>
          <ul className="works">
            {items.map((item, i) => (
              <li key={item.slug} className={`work ${hot === item.slug ? "is-hot" : ""}`}>
                <a href={`#${item.slug}`} {...point(item.slug)}>
                  <span className="xp-devices">{pictures ? <Devices item={item} wide={i === 0} /> : null}</span>
                  <span className="work-text">
                    <b>{item.name}</b>
                    <span>{item.tagline}</span>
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
  groups,
  current,
  hot,
  point,
  onPick,
}: {
  groups: Group[];
  current: number;
  hot: string;
  point: (slug: string) => { onPointerEnter: () => void; onPointerLeave: () => void };
  onPick: (i: number) => void;
}) {
  const sleeves = groups.flatMap(({ items, colour }, group) => items.map((item) => ({ item, colour, group })));
  const rows = Math.ceil(sleeves.length / 2);
  const rim = 18 + rows * STEP;
  return (
    <svg aria-hidden viewBox={`0 0 320 ${rim + 98}`} className="crate">
      <rect x="12" y={rim - 6} width="296" height="96" className="crate-inside" />
      {/* Two stacks, from the back of the crate to its front. */}
      {sleeves.map(({ item, colour, group }, i) => {
        const row = i % rows;
        const back = (rows - 1 - row) * 0.9;
        const x = i < rows ? 18 + back : 163;
        return (
          <g
            key={item.slug}
            {...point(item.slug)}
            onClick={() => onPick(i)}
            style={{ "--tone": colour, "--row": row } as React.CSSProperties}
            className={`sleeve ${current === group ? "is-current" : ""} ${hot === item.slug ? "is-hot" : ""}`}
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
  const groups = groupsOf(p);
  const all = groups.flatMap((group) => group.items);
  const next = all[(all.indexOf(item) + 1) % all.length];
  const status = item.group === "active" ? "active" : "url" in item ? "live" : "delivered";
  return (
    <div className="room-body" style={{ "--tone": groups.find((group) => group.items.includes(item))!.colour } as React.CSSProperties}>
      <header className="work-head">
        <div>
          <h2 className="xp-role">{item.name}</h2>
          <p className="xp-lead mt-4">{item.tagline}</p>
        </div>
        {"url" in item && item.url ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="button gap-1 rounded-full bg-host text-white">
            {p.visitSiteCta}
            <IconArrowUpRight className="h-4 w-4" />
          </a>
        ) : null}
      </header>
      <div className="work-stage">
        <Devices item={item} large />
      </div>
      <dl className="work-facts">
        {[
          [p.roleLabel, item.role],
          [
            p.statusLabel,
            <span key="status" className={`work-status is-${status}`}>
              {p.status[status]}
            </span>,
          ],
          [p.typeLabel, item.company],
        ].map(([label, value], i) => (
          <div key={i}>
            <dt className="text-sm text-dim">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <Part title={p.overviewLabel}>
        <p className="xp-lead max-w-3xl">{item.overview}</p>
      </Part>
      <Part title={p.problemLabel}>
        <p className="max-w-3xl text-pretty leading-7">{item.problem}</p>
      </Part>
      {[
        { title: p.workedOnLabel, items: item.workedOn },
        { title: p.contributionsLabel, items: item.contributions },
        ...("architecture" in item && item.architecture ? [{ title: p.architectureLabel, items: item.architecture }] : []),
        ...("challenges" in item && item.challenges ? [{ title: p.challengesLabel, items: item.challenges }] : []),
      ].map((part) => (
        <Part key={part.title} title={part.title}>
          <ul className="xp-list work-points">
            {part.items.map((entry) => (
              <Point key={entry} text={entry} />
            ))}
          </ul>
        </Part>
      ))}
      <Part title={p.stackLabel}>
        <ul className="work-stack">
          {item.stack.map((name) => {
            const { mark, colour } = lookOf(name) ?? { mark: "parts", colour: "#3f51ff" };
            return (
              <li key={name}>
                <Mark mark={mark} colour={colour} drawn />
                {name}
              </li>
            );
          })}
        </ul>
      </Part>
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

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="work-part">
      <h3>{title}</h3>
      <div>{children}</div>
    </section>
  );
}

/** "Name: what it does" and "What went wrong; what I did" get their first half in bold. */
export function Point({ text }: { text: string }) {
  const { locale } = useI18n();
  const [, head, rest] = text.match(/^(.+?)[:;] (.+)$/) ?? [];
  return (
    <li>
      {head ? (
        <>
          <b>{head}</b>
          <span className="text-dim">{rest[0].toLocaleUpperCase(locale) + rest.slice(1)}</span>
        </>
      ) : (
        text
      )}
    </li>
  );
}
