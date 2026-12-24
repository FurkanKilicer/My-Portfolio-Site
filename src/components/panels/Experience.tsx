"use client";

import Image from "next/image";
import { LOGOS } from "@/components/panels/about-data";
import { BuildTime } from "@/components/panels/BuildTime";
import { Devices } from "@/components/panels/Devices";
import { Point } from "@/components/panels/Projects";
import { useReading } from "@/components/panels/useReading";
import { useI18n } from "@/i18n/LanguageProvider";
import type { Messages } from "@/i18n/messages";

type Job = Messages["experience"]["items"][number];

const COLOURS = ["var(--host)", "var(--dashboard)", "var(--cart)", "var(--catalog)"];

/** Jobs told one after another beside a cut tree trunk, where each job is a ring as thick as it was long. */
export function Experience({ open, pictures }: { open: boolean; pictures: boolean }) {
  const { t } = useI18n();
  const e = t.experience;
  // The ring of the job being read is the painted one.
  const { ref, current, goTo } = useReading(open, ".xp-job");

  return (
    <div ref={ref} className="room-row xp">
      <div className="xp-side">
        <h2 className="xp-title">{e.title}</h2>
        <Trunk jobs={e.items} current={Math.max(0, current)} onPick={goTo} />
      </div>
      {e.items.map((job, i) => (
        <Chapter key={job.period} job={job} index={i} pictures={pictures} />
      ))}
    </div>
  );
}

function Chapter({ job, index, pictures }: { job: Job; index: number; pictures: boolean }) {
  const { t } = useI18n();
  const e = t.experience;
  const logo = LOGOS[job.company.split(" ")[0]];
  const products = t.products.items;
  const shown = products.filter((item) => job.products.some((name) => name === item.name));
  return (
    <article className="xp-job" style={{ "--tone": COLOURS[index] } as React.CSSProperties}>
      <header className="xp-head">
        {logo ? (
          <span aria-hidden className="path-logo">
            <Image src={logo} alt="" width={96} height={96} />
          </span>
        ) : null}
        <p className="leading-snug">
          <b className="block">{job.company}</b>
          <span className="text-dim">{job.period}</span>
        </p>
        <h3 className="xp-role">{job.role}</h3>
      </header>
      <div className="xp-columns">
        <div>
          <p className="xp-lead">{job.overview}</p>
          <p className="mt-5 text-dim">{job.stack.join(", ")}</p>
        </div>
        <div>
          <h4 className="xp-label">{e.contributionsLabel}</h4>
          {index === 0 ? <BuildTime /> : null}
          <List items={job.contributions} />
        </div>
        <div>
          <h4 className="xp-label">{e.responsibilitiesLabel}</h4>
          <List items={job.responsibilities} />
        </div>
        {shown.length ? (
          <div className="xp-work">
            <h4 className="xp-label">{e.projectsLabel}</h4>
            <ul className="xp-shelf">
              {shown.map((item) => (
                <li key={item.slug}>
                  <a href={`#${item.slug}`}>
                    <span className="xp-devices">{pictures ? <Devices item={item} /> : null}</span>
                    <b>{item.name}</b>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </article>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="xp-list">
      {items.map((item) => (
        <Point key={item} text={item} />
      ))}
    </ul>
  );
}

// ---- The trunk ----

const STEPS = 90;
/** Trees do not grow in perfect circles. The same shape at every size, so rings never cross. */
const wobble = (a: number) => 1 + 0.02 * Math.sin(2 * a + 0.6) + 0.013 * Math.sin(3 * a + 2) + 0.006 * Math.sin(7 * a);
const point = (r: number, a: number) => `${(r * wobble(a) * Math.cos(a)).toFixed(1)} ${(r * wobble(a) * Math.sin(a)).toFixed(1)}`;
const curve = (r: number, from = 0, to = Math.PI * 2) =>
  Array.from({ length: STEPS + 1 }, (_, i) => point(r, from + ((to - from) * i) / STEPS));
const ring = (r: number) => `M${curve(r).join("L")}Z`;
const RING = ring(100);

/** Time runs from the heart to the bark. shortcut: "to" of the current job in the locales is the bark; raise it each new year. */
function Trunk({ jobs, current, onPick }: { jobs: Job[]; current: number; onPick: (i: number) => void }) {
  const start = Math.floor(Math.min(...jobs.map((job) => job.from)));
  const end = Math.ceil(Math.max(...jobs.map((job) => job.to)));
  const radius = (year: number) => 12 + (84 * (year - start)) / (end - start);
  const years = Array.from({ length: end - start }, (_, i) => start + i);
  return (
    <svg aria-hidden viewBox="-108 -108 216 216" className="trunk">
      <defs>
        <path id="trunk-ring" d={RING} vectorEffect="non-scaling-stroke" />
      </defs>
      <use href="#trunk-ring" transform="scale(1.04)" className="trunk-bark" />
      <use href="#trunk-ring" transform="scale(0.97)" className="trunk-wood" />
      {jobs.map((job, i) => {
        // A job held beside another one takes a slice of its ring, not all of it.
        const beside = jobs.some((other) => other !== job && other.from < job.from && other.to > job.to);
        const [inner, outer] = [radius(job.from), radius(job.to)];
        const d = beside
          ? `M${curve(outer, 0.5, 2.6).join("L")}L${curve(inner, 0.5, 2.6).reverse().join("L")}Z`
          : `${ring(outer)}${ring(inner)}`;
        return (
          <path
            key={job.period}
            d={d}
            fillRule="evenodd"
            style={{ "--tone": COLOURS[i] } as React.CSSProperties}
            onClick={() => onPick(i)}
            className={`trunk-job ${current === i ? "is-current" : ""}`}
          />
        );
      })}
      <g className="trunk-grain">
        {years.flatMap((year) =>
          [0, 0.3, 0.55, 0.8].map((part) => (
            <use key={year + part} href="#trunk-ring" transform={`scale(${(radius(year + part) / 100).toFixed(3)})`} opacity={part ? 0.3 : 0.85} />
          )),
        )}
      </g>
      <g className="trunk-years">
        {years.filter((_, i) => i % 2 === 0).map((year) => (
          <text key={year} x={radius(year + 0.5)} y="0">
            {`’${String(year).slice(2)}`}
          </text>
        ))}
      </g>
    </svg>
  );
}
