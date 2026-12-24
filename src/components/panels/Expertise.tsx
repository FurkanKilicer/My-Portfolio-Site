"use client";

import { useState } from "react";
import { TOOLS } from "@/components/panels/expertise-data";
import { Mark } from "@/components/panels/Mark";
import { Shelf, projectsWith } from "@/components/panels/Shelf";
import { useReading } from "@/components/panels/useReading";
import { useI18n } from "@/i18n/LanguageProvider";
import type { Messages } from "@/i18n/messages";

type Group = Messages["expertise"]["groups"][number];

const COLOURS = ["#3f51ff", "var(--dashboard)", "var(--catalog)", "var(--cart)", "#ff8fc0"];

const lookOf = (name: string) => {
  const { mark, colour } = TOOLS[name] ?? { mark: "frame", colour: "ink" };
  return { mark, colour };
};

/** The lawn's toolbox with a drawer for every group; the group being read has its drawer open. */
export function Expertise({ open, pictures }: { open: boolean; pictures: boolean }) {
  const { t } = useI18n();
  const e = t.expertise;
  // The first drawer opens once the page has come to rest.
  const { ref, current, goTo } = useReading(open, ".kit-group", 1000);
  return (
    <div ref={ref} className="room-row kit">
      <div className="kit-side">
        <h2 className="xp-title">{e.title}</h2>
        <Toolbox titles={e.groups.map((g) => g.title)} current={open ? current : -1} onPick={goTo} />
      </div>
      <div className="kit-groups">
        {e.groups.map((group, i) => (
          <Tools key={i} group={group} colour={COLOURS[i]} pictures={pictures} />
        ))}
      </div>
    </div>
  );
}

function Tools({ group, colour, pictures }: { group: Group; colour: string; pictures: boolean }) {
  const { t } = useI18n();
  const stackOf = (name: string) => TOOLS[name]?.stack ?? [name];
  const inProjects = (name: string) => projectsWith(t.products.items, stackOf(name)).length > 0;
  const [picked, setPicked] = useState(() => group.items.findIndex(inProjects));
  const tool = group.items[picked];
  return (
    <section className="kit-group" style={{ "--tone": colour } as React.CSSProperties}>
      <h3 className="xp-role">{group.title}</h3>
      <ul className="kit-tools">
        {group.items.map((name, i) => (
          <li key={name}>
            {inProjects(name) ? (
              <button type="button" aria-pressed={picked === i} onClick={() => setPicked(i)} className="tool">
                <Mark {...lookOf(name)} drawn={pictures} />
                <span>{name}</span>
              </button>
            ) : (
              <span className="tool">
                <Mark {...lookOf(name)} drawn={pictures} />
                <span>{name}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
      {tool ? <Shelf tool={tool} stack={stackOf(tool)} pictures={pictures} /> : null}
    </section>
  );
}

// ---- The toolbox ----

const DRAWER = 46;
/** Small things lying in an open drawer: x, width, colour. */
const LOOSE = [
  [14, 46, "#ffd34d"],
  [70, 18, "#eef1ec"],
  [98, 34, "#3f51ff"],
  [142, 14, "#ff8fc0"],
  [166, 38, "#00b383"],
] as const;

function Toolbox({ titles, current, onPick }: { titles: string[]; current: number; onPick: (i: number) => void }) {
  const bottom = 92 + titles.length * DRAWER;
  return (
    <svg aria-hidden viewBox={`-30 0 300 ${bottom + 40}`} className="toolbox">
      <path d="M84 50V34a16 16 0 0 1 16-16h40a16 16 0 0 1 16 16v16" className="toolbox-handle" />
      <path d={`M232 92l22-18V${bottom - 16}L232 ${bottom + 4}z`} className="toolbox-flank" />
      <path d="M8 60l22-16h224l-22 16z" className="toolbox-top" />
      <path d="M232 60l22-16v32l-22 18z" className="toolbox-flank is-lid" />
      <rect x="4" y="86" width="232" height={bottom - 80} rx="10" className="toolbox-body" />
      <rect x="0" y="56" width="240" height="36" rx="10" className="toolbox-lid" />
      <rect x="104" y="78" width="32" height="24" rx="5" className="toolbox-latch" />
      {/* From the bottom up, so an open drawer hangs over the one below it. */}
      {titles
        .map((title, i) => (
          <g
            key={i}
            transform={`translate(12 ${100 + i * DRAWER})`}
            onClick={() => onPick(i)}
            style={{ "--tone": COLOURS[i] } as React.CSSProperties}
            className={`drawer ${current === i ? "is-open" : ""}`}
          >
            <rect width="216" height={DRAWER - 6} rx="6" className="drawer-slot" />
            <g className="drawer-tray">
              <rect width="216" height="32" className="drawer-floor" />
              {LOOSE.map(([x, width, colour]) => (
                <rect key={x} x={x} y="8" width={width} height="15" rx="5" fill={colour} />
              ))}
            </g>
            <g className="drawer-front">
              <rect width="216" height={DRAWER - 6} rx="6" className="drawer-face" />
              <rect x="88" y={DRAWER - 15} width="40" height="5" rx="2.5" className="drawer-grip" />
              <text x="108" y="18">
                {title}
              </text>
            </g>
          </g>
        ))
        .reverse()}
    </svg>
  );
}
