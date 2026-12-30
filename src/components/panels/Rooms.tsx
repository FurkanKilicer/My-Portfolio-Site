"use client";

import { memo, useEffect, useRef, useState } from "react";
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

const ROOMS = ["about", "projects", "expertise", "experience", "architecture", "contact"];

/**
 * The browser prepares a page's shadows, glass and pictures when it first draws them, which froze the slide to it.
 * So every page is drawn once, too faint to see, while the visitor is still looking at the lawn. Not on phones: they open pages flat.
 */
function useRehearsal(idle: boolean) {
  const [room, setRoom] = useState<string>();
  const next = useRef(0); // in ROOMS
  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (!idle || connection?.saveData || !window.matchMedia("(min-width: 48rem)").matches) return;
    const step = () => {
      setRoom(ROOMS[next.current]);
      if (next.current++ < ROOMS.length) timer = setTimeout(step, 450);
    };
    // First the name is mown and the toys come up, or the lawn slides back
    let timer = setTimeout(step, 4000);
    return () => {
      clearTimeout(timer);
      setRoom(undefined);
    };
  }, [idle]);
  return room;
}

/** Every page is in the HTML from the start, so search engines can read it. */
export function Rooms({ current }: { current: string }) {
  const { t } = useI18n();
  const l = t.lawn.labels;
  const project = t.products.items.find((item) => item.slug === current);

  // A project stays in place while the lawn slides back over it.
  const [lastSlug, setLastSlug] = useState(current);
  if (project && lastSlug !== current) setLastSlug(current);
  const shown = project ?? t.products.items.find((item) => item.slug === lastSlug);

  // A page's pictures are only made and fetched once somebody goes there, or it is rehearsed.
  const [visited, setVisited] = useState<string[]>([]);
  const rehearsal = useRehearsal(!current);
  const rehearsed = current ? undefined : rehearsal;
  const drawn = current || rehearsed;
  if (drawn && !visited.includes(drawn)) setVisited([...visited, drawn]);

  const room = (id: string, title: string, children: React.ReactNode) => (
    <Room open={current === id} rehearsed={rehearsed === id} side={sideOf(id)} title={title}>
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
        <Room key={shown.slug} open={!!project} side={sideOf(shown.slug)} title={shown.name}>
          <Project item={shown} />
        </Room>
      ) : null}
    </>
  );
}
