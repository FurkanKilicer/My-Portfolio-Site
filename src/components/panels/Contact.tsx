"use client";

import Image from "next/image";
import { useState } from "react";
import { IconArrowUpRight } from "@/components/icons";
import { Mark } from "@/components/panels/Mark";
import { useI18n } from "@/i18n/LanguageProvider";

/** The lawn's mailbox and the mail that comes out of it: an envelope with the address and a postcard for each profile. Nothing is sent from here. */
export function Contact({ open }: { open: boolean }) {
  const { t } = useI18n();
  const c = t.contact;
  const s = t.social;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(s.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Not allowed here; the address is on the page to select.
    }
  };

  const cards = [
    { name: "LinkedIn", value: "furkan-kilicer", href: s.linkedin, mark: "linkedin", colour: "#fff" },
    { name: "GitHub", value: "furkan-kilicer", href: s.github, mark: "github", colour: "#101418" },
  ];

  return (
    <div className="room-row kit post">
      <div className="kit-side">
        <h2 className="xp-title">{c.title}</h2>
        <Mailbox />
      </div>
      <div className="post-desk">
        <div>
          <p className="xp-lead">{c.summary}</p>
          <ul className="mail">
            <li>
              <div className="piece envelope">
                <span aria-hidden className="envelope-stamp">
                  {open ? <Image src="/furkan.webp" alt="" width={72} height={72} /> : null}
                </span>
                <Postmark city={t.hero.location.split(",")[0]} />
                <a href={`mailto:${s.email}`} className="piece-link">
                  <span className="block text-base">{t.about.contact.email}</span>
                  <b className="envelope-address">{s.email}</b>
                </a>
                <button type="button" onClick={copy} className="key touch envelope-copy">
                  <span aria-live="polite">{copied ? c.copied : c.copy}</span>
                </button>
                <span aria-hidden className={`envelope-seal ${copied ? "is-down" : ""}`}>
                  {c.copied}
                </span>
              </div>
            </li>
            {cards.map((card) => (
              <li key={card.name}>
                <a href={card.href} target="_blank" rel="noopener noreferrer" className={`piece postcard is-${card.mark}`}>
                  <Mark mark={card.mark} colour={card.colour} drawn={open} />
                  <IconArrowUpRight className="absolute right-4 top-4 h-5 w-5" />
                  <span className="mt-auto">
                    <b className="block text-xl">{card.name}</b>
                    {card.value}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <section className="faq">
          <h3 className="xp-label">{c.faq.title}</h3>
          <div className="faq-list">
            {c.faq.items.map(({ question, answer }) => (
              <div key={question}>
                <h4>{question}</h4>
                <p>{answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Postmark({ city }: { city: string }) {
  return (
    <svg aria-hidden viewBox="0 0 150 64" className="envelope-postmark">
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="32" cy="32" r="30" />
        <circle cx="32" cy="32" r="24" strokeWidth="1" />
        {[14, 26, 38, 50].map((y) => (
          <path key={y} d={`M66 ${y}q10-7 20 0t20 0t20 0t20 0`} />
        ))}
      </g>
      <text x="32" y="33">{city}</text>
    </svg>
  );
}

function Mailbox() {
  return (
    <svg aria-hidden viewBox="10 -14 300 350" className="mailbox">
      <defs>
        <linearGradient id="mailbox-hull" x1="0.3" y1="0" x2="0.75" y2="1">
          <stop offset="0" stopColor="#62abf7" />
          <stop offset="0.45" stopColor="#1f6fcb" />
          <stop offset="1" stopColor="#124a8c" />
        </linearGradient>
      </defs>
      <path d="M128 226h36v98a8 8 0 0 1-8 8h-20a8 8 0 0 1-8-8z" fill="#f3efe4" />
      <path d="M150 226h14v98a8 8 0 0 1-8 8h-6z" fill="#cfc9ba" />
      <path d="M82 35L152 9A80 80 0 0 1 260 84V206a8 8 0 0 1-5 8L186 240H110V110z" fill="url(#mailbox-hull)" />
      <path d="M30 110a80 80 0 0 1 160 0V230a10 10 0 0 1-10 10H40a10 10 0 0 1-10-10z" fill="#1f7ae0" />
      <path d="M42 112a68 68 0 0 1 136 0V220a8 8 0 0 1-8 8H50a8 8 0 0 1-8-8z" fill="#3a90f2" />
      <rect x="56" y="108" width="108" height="18" rx="9" fill="#0c2f5c" />
      <rect x="78" y="164" width="64" height="34" rx="8" fill="#fff" />
      <text x="110" y="182" className="mailbox-name">
        FK
      </text>
      <g className="mailbox-flag">
        <rect x="-5" y="-86" width="10" height="92" rx="5" fill="#d99c00" />
        <rect x="-5" y="-88" width="50" height="32" rx="6" fill="#ffc21a" />
        <circle r="8" fill="#0c2f5c" />
      </g>
    </svg>
  );
}
