"use client";

import Image from "next/image";
import { useState } from "react";
import { IconArrowRight, IconArrowUpRight, IconDownload, IconGitHub, IconLinkedIn, IconMail, IconPhone } from "@/components/icons";
import { Badge } from "@/components/panels/Badge";
import { CV_URL, FEATURED, FILMS, LOGOS } from "@/components/panels/about-data";
import { useI18n } from "@/i18n/LanguageProvider";

/** One long row, from who to what they like. Personal entries come from about-data.ts. */
export function About({ open }: { open: boolean }) {
  const { t } = useI18n();
  const a = t.about;
  return (
    <div className="room-row about">
      <Badge open={open} />
      <section className="room-col about-intro">
        <h2 className="about-title">{a.title}</h2>
        {a.paragraphs.map((p) => (
          <p key={p} className="text-pretty text-lg leading-8">
            {p}
          </p>
        ))}
      </section>
      <Contact />
      <Path />
      <Featured />
      <Films />
    </div>
  );
}

function Contact() {
  const { t } = useI18n();
  const s = t.social;
  const c = t.about.contact;
  // The colour that fills a tile under the pointer: that of the shape behind it.
  const tiles = [
    { name: c.email, value: s.email, href: `mailto:${s.email}`, Icon: IconMail, fill: "var(--catalog)" },
    { name: "LinkedIn", value: "furkan-kilicer", href: s.linkedin, Icon: IconLinkedIn, fill: "var(--host)", on: "#fff" },
    { name: "GitHub", value: "furkan-kilicer", href: s.github, Icon: IconGitHub, fill: "var(--cart)" },
    { name: c.phone, value: s.phone, href: s.phoneHref, Icon: IconPhone, fill: "var(--dashboard)" },
  ];
  const cv = (
    <>
      <IconDownload className="h-6 w-6" />
      <b className="text-lg">{c.cv}</b>
      <span className="ml-auto">{CV_URL ? c.open : c.soon}</span>
    </>
  );
  return (
    <section className="room-col about-contact">
      <span aria-hidden className="glass-shapes">
        <i />
        <i />
        <i />
      </span>
      <h3 className="about-label">{c.title}</h3>
      {CV_URL ? (
        <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="tile-cv glass press flood">
          {cv}
        </a>
      ) : (
        <p className="tile-cv glass">{cv}</p>
      )}
      <ul className="grid flex-1 grid-cols-2 gap-3">
        {tiles.map(({ name, value, href, Icon, fill, on }) => {
          const external = href.startsWith("https");
          return (
            <li key={name}>
              <a href={href} className="tile glass press flood" style={{ "--fill": fill, "--on": on } as React.CSSProperties} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <span className="tile-icon">
                  <Icon className="h-5 w-5" />
                </span>
                {external ? <IconArrowUpRight className="tile-arrow absolute right-4 top-4 h-5 w-5" /> : null}
                <b className="mt-auto text-lg leading-tight">{name}</b>
                <span className="text-sm [overflow-wrap:anywhere]">
                  {value.split("@").map((part, i) => (i ? <span key={part} className="inline-block">@{part}</span> : part))}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Path() {
  const { t } = useI18n();
  const p = t.about.path;
  const work = t.experience.items.map((item, i) => {
    const from = Math.floor(item.from);
    const to = Math.floor(item.to);
    return {
      name: item.company.split(" | ")[0],
      detail: item.role,
      years: i === 0 ? `${from}–` : from === to ? `${from}` : `${from}–${to}`,
    };
  });
  const list = (rows: { name: string; detail: string; years: string; mark?: string }[]) => (
    <ul>
      {rows.map((row) => {
        const logo = LOGOS[row.name.split(" ")[0]];
        return (
          <li key={row.name + row.detail} className="path-row">
            <span aria-hidden className="path-logo">
              {logo ? <Image src={logo} alt="" width={96} height={96} /> : (row.mark ?? row.name[0])}
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-lg leading-snug">{row.name}</b>
              <span className="block leading-snug text-dim">{row.detail}</span>
            </span>
            <span className="shrink-0 tabular-nums text-dim">{row.years}</span>
          </li>
        );
      })}
    </ul>
  );
  return (
    <section className="room-col about-path">
      <h3 className="about-label">{p.work}</h3>
      {list(work)}
      <h3 className="about-label mt-8">{p.education}</h3>
      {list(p.entries)}
      <a href="#experience" className="mt-5 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
        {p.more}
      </a>
    </section>
  );
}

function Featured() {
  const { t } = useI18n();
  return (
    <section className="room-col about-featured">
      <h3 className="about-label">{t.about.personal.featured}</h3>
      <div className="line">
        <svg aria-hidden viewBox="0 0 100 20" preserveAspectRatio="none" className="line-rope">
          <path d="M0 2 Q50 20 100 2" vectorEffect="non-scaling-stroke" />
        </svg>
        <ul className="line-photos">
          {FEATURED.map(({ slug, image }) => (
            <li key={slug}>
              <a href={`#${slug}`} className="polaroid">
                <span aria-hidden className="peg" />
                <span className="polaroid-picture">
                  <Image src={image} alt="" fill sizes="300px" className="object-cover object-top" />
                </span>
                <b>{t.products.items.find((item) => item.slug === slug)?.name}</b>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <a href="#projects" className="all-projects glass press flood" style={{ "--on": "#fff" } as React.CSSProperties}>
        <span className="tile-icon">
          <IconArrowRight className="h-5 w-5" />
        </span>
        {t.about.personal.allProjects.replace("{count}", String(t.products.items.length))}
      </a>
    </section>
  );
}

function Films() {
  const { t } = useI18n();
  const p = t.about.personal;
  const [current, setCurrent] = useState(0);
  const film = FILMS[current];
  return (
    <section className="room-col about-films">
      <h3 className="about-label">{p.films}</h3>
      <button
        type="button"
        aria-label={p.nextFilm}
        onClick={() => setCurrent((current + 1) % FILMS.length)}
        className="lightbox press"
      >
        <span className="lightbox-roll" style={{ transform: `translateY(${-100 * current}%)` }}>
          {FILMS.map((f) => (
            <span key={f.title} className="poster">
              <Image src={f.image} alt="" fill sizes="320px" className="object-cover" />
            </span>
          ))}
        </span>
      </button>
      <p aria-live="polite" className="mt-4 flex items-baseline gap-3">
        <b className="text-xl leading-snug">{film.title}</b>
        <span className="text-dim">{film.year}</span>
        <span className="ml-auto tabular-nums text-dim">
          {current + 1}/{FILMS.length}
        </span>
      </p>
    </section>
  );
}
