"use client";

import { memo, useState } from "react";
import { sideOf } from "@/components/lawn/items";
import { About as AboutPage } from "@/components/panels/About";
import { Architecture as ArchitecturePage } from "@/components/panels/Architecture";
import { Contact as ContactPage } from "@/components/panels/Contact";
import { Experience as ExperiencePage } from "@/components/panels/Experience";
import { Expertise as ExpertisePage } from "@/components/panels/Expertise";
import { Project, Projects as ProjectsPage } from "@/components/panels/Projects";
import { Room } from "@/components/panels/Room";
import { useI18n } from "@/i18n/LanguageProvider";

// Going somewhere changes one or two pages; the others are not worked out again.
const About = memo(AboutPage);
const Architecture = memo(ArchitecturePage);
const Contact = memo(ContactPage);
const Experience = memo(ExperiencePage);
const Expertise = memo(ExpertisePage);
const Projects = memo(ProjectsPage);

/** Every page is in the HTML from the start, so search engines can read it. */
export function Rooms({ current, narrow }: { current: string; narrow: boolean }) {
  const { t } = useI18n();
  const l = t.lawn.labels;
  const project = t.products.items.find((item) => item.slug === current);

  // A project stays in place while the lawn slides back over it.
  const [lastSlug, setLastSlug] = useState(current);
  if (project && lastSlug !== current) setLastSlug(current);
  const shown = project ?? t.products.items.find((item) => item.slug === lastSlug);

  // A page's pictures are only made and fetched once somebody goes there.
  const [visited, setVisited] = useState<string[]>([]);
  if (current && !visited.includes(current)) setVisited([...visited, current]);

  const room = (id: string, title: string, children: React.ReactNode) => (
    <Room open={current === id} side={sideOf(id, narrow)} title={title}>
      {children}
    </Room>
  );

  return (
    <>
      {room("about", l.about, <About open={current === "about"} />)}
      {room("architecture", l.architecture, <Architecture open={current === "architecture"} pictures={visited.includes("architecture")} />)}
      {room("expertise", l.expertise, <Expertise open={current === "expertise"} pictures={visited.includes("expertise")} />)}
      {room("experience", l.experience, <Experience open={current === "experience"} pictures={visited.includes("experience")} />)}
      {room("projects", l.projects, <Projects open={current === "projects"} pictures={visited.includes("projects")} />)}
      {room("contact", l.contact, <Contact open={current === "contact"} />)}
      {shown ? (
        <Room key={shown.slug} open={!!project} side={sideOf(shown.slug, narrow)} title={shown.name}>
          <Project item={shown} />
        </Room>
      ) : null}
    </>
  );
}
