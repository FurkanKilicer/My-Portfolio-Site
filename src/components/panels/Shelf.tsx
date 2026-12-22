"use client";

import { Devices } from "@/components/panels/Devices";
import { useI18n } from "@/i18n/LanguageProvider";
import type { Messages } from "@/i18n/messages";

type Project = Messages["products"]["items"][number];

/** Projects that name one of these in their `stack`; work that may be shown comes first. */
export const projectsWith = (projects: Project[], stack: string[]) =>
  projects
    .filter((item) => item.stack.some((name) => stack.includes(name)))
    .sort((a, b) => Number("overlay" in a) - Number("overlay" in b));

/** Up to five projects built with a tool, standing in a row. */
export function Shelf({ tool, stack = [tool], pictures }: { tool: string; stack?: string[]; pictures: boolean }) {
  const { t } = useI18n();
  const shown = projectsWith(t.products.items, stack).slice(0, 5);
  return (
    <>
      <h4 aria-live="polite" className="xp-label mt-10">
        {t.expertise.projectsLabel.replace("{tool}", tool)}
      </h4>
      <ul key={tool} className="xp-shelf kit-shelf" style={{ "--count": shown.length } as React.CSSProperties}>
        {shown.map((item) => (
          <li key={item.slug}>
            <a href={`#${item.slug}`}>
              <span className="xp-devices">{pictures ? <Devices item={item} /> : null}</span>
              <b>{item.name}</b>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
