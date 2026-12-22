"use client";

import { BuildTime } from "@/components/panels/BuildTime";
import { Shelf } from "@/components/panels/Shelf";
import { useReading } from "@/components/panels/useReading";
import { useI18n } from "@/i18n/LanguageProvider";
import type { Messages } from "@/i18n/messages";

type Step = Messages["architecture"]["steps"][number];

const BLOCKS = ["host", "catalog", "cart", "dashboard", "shared", "pink"] as const;
type Block = (typeof BLOCKS)[number];
/** Left, top, width, height in % of the drawing, and which of the step's parts it stands for. */
type Place = [x: number, y: number, w: number, h: number, part?: number];

/**
 * Where the same six blocks lie in every step of `architecture.steps` (locales), in the same order.
 * Later ones lie on top. Blocks that are left out shrink away.
 */
const PLACES: { blocks: Partial<Record<Block, Place>>; fused?: boolean; nested?: boolean; tool?: string }[] = [
  // One block: the parts of the next step are in it, not yet apart.
  {
    fused: true,
    blocks: {
      host: [6, 8, 88, 79],
      catalog: [10, 27, 26.7, 34, 1],
      cart: [36.7, 27, 26.6, 34, 2],
      dashboard: [63.3, 27, 26.7, 34, 3],
      shared: [10, 61, 80, 20, 4],
    },
  },
  {
    blocks: {
      host: [6, 8, 88, 22, 0],
      catalog: [6, 35, 27, 30, 1],
      cart: [36.5, 35, 27, 30, 2],
      dashboard: [67, 35, 27, 30, 3],
      shared: [6, 70, 88, 17, 4],
    },
  },
  {
    nested: true,
    tool: "Next.js",
    blocks: {
      host: [4, 6, 92, 84, 0],
      shared: [12, 22, 76, 61, 1],
      catalog: [20, 38, 60, 38, 2],
      dashboard: [28, 54, 44, 15, 3],
    },
  },
  { blocks: { host: [4, 12, 52, 20, 0], cart: [24, 38, 52, 20, 1], dashboard: [44, 64, 52, 20, 2] } },
  { tool: "Redux", blocks: { host: [4, 12, 92, 20, 0], pink: [20, 38, 60, 20, 1], dashboard: [34, 64, 32, 20, 2] } },
  {
    tool: "Ophelia",
    blocks: {
      host: [24, 6, 52, 18, 2],
      catalog: [15, 29, 33.5, 15, 1],
      cart: [51.5, 29, 33.5, 15, 1],
      dashboard: [9, 49, 39.5, 15, 1],
      pink: [51.5, 49, 39.5, 15, 1],
      shared: [4, 69, 92, 17, 0],
    },
  },
];

/** One set of blocks that rebuilds itself into the architecture being read. */
export function Architecture({ open, pictures }: { open: boolean; pictures: boolean }) {
  const { t } = useI18n();
  const a = t.architecture;
  const { ref, current } = useReading(open, ".kit-group");
  return (
    <div ref={ref} className="room-row kit">
      <div className="kit-side">
        <h2 className="xp-title">{a.title}</h2>
        <Blocks step={Math.max(0, current)} />
      </div>
      <div className="kit-groups">
        {a.steps.map((step, i) => (
          <Chapter key={i} step={step} index={i} pictures={pictures} />
        ))}
      </div>
    </div>
  );
}

function Chapter({ step, index, pictures }: { step: Step; index: number; pictures: boolean }) {
  const { blocks, tool } = PLACES[index];
  const colourOf = (part: number) => BLOCKS.find((block) => blocks[block]?.[4] === part);
  return (
    <section className="kit-group" style={{ "--tone": "#3f51ff" } as React.CSSProperties}>
      <h3 className="xp-role">{step.title}</h3>
      {/* On a phone the drawing beside the text is out of sight, so every step has its own. */}
      <div className="md:hidden">
        <Blocks step={index} />
      </div>
      <p className="xp-lead mt-6 max-w-3xl">{step.body}</p>
      {step.points.length ? (
        <ul className="xp-list mt-6">
          {step.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : null}
      {index === 1 ? (
        <div className="mt-8 max-w-md">
          <BuildTime />
        </div>
      ) : null}
      {step.parts.length ? (
        <dl className="arch-parts">
          {step.parts.map((part, i) => (
            <div key={part.name} data-block={colourOf(i)}>
              <dt>{part.name}</dt>
              <dd>{part.desc}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {tool ? <Shelf tool={tool} pictures={pictures} /> : null}
    </section>
  );
}

function Blocks({ step }: { step: number }) {
  const { t } = useI18n();
  const { blocks, fused, nested } = PLACES[step];
  const order = Object.keys(blocks);
  const parts = t.architecture.steps[fused ? step + 1 : step].parts;
  return (
    <div aria-hidden className={`arch-blocks ${nested ? "is-nested" : ""} ${fused ? "is-fused" : ""}`}>
      {BLOCKS.map((block) => {
        const place = blocks[block];
        const [x, y, w, h, part] = place ?? [44, 44, 12, 12];
        const label = part === undefined ? "" : parts[part].name;
        return (
          <div
            key={block}
            data-block={block}
            className={`arch-block ${place ? "" : "is-away"}`}
            style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, zIndex: order.indexOf(block) + 1 }}
          >
            {/* A new key fades the new name in. */}
            <span key={step + label}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
