"use client";

import Image from "next/image";
import { useState } from "react";
import { Mark } from "@/components/panels/Mark";
import { useI18n } from "@/i18n/LanguageProvider";

/** The lawn's mailbox and a letter for it. Posting opens the visitor's own mail app; nothing is sent from here. */
export function Contact({ open }: { open: boolean }) {
  const { t } = useI18n();
  const c = t.contact;
  const s = t.social;
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [posted, setPosted] = useState(0);
  const [copied, setCopied] = useState(false);

  const post = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subject = [c.letter.subject, name.trim()].filter(Boolean).join(": ");
    const body = [c.letter.greeting, message.trim(), [c.letter.closing, name.trim()].filter(Boolean).join("\n")].join("\n\n");
    const href = `mailto:${s.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`;
    setPosted(posted + 1);
    // The envelope lands first; on a phone the mailbox has to come back into view for that.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) e.currentTarget.closest(".room")?.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => window.location.assign(href), calm ? 0 : 1200);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(s.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Not allowed here; the address is on the page to select.
    }
  };

  const ways = [
    { name: t.about.contact.email, value: s.email, href: `mailto:${s.email}`, mark: "mail", colour: "#2f8bf0" },
    { name: "LinkedIn", value: "furkan-kilicer", href: s.linkedin, mark: "linkedin", colour: "#0a66c2" },
    { name: "GitHub", value: "furkan-kilicer", href: s.github, mark: "github", colour: "ink" },
    { name: t.about.contact.phone, value: s.phone, href: s.phoneHref, mark: "phone", colour: "#00b383" },
  ];

  return (
    <div className="room-row kit post">
      <div className="kit-side">
        <h2 className="xp-title">{c.title}</h2>
        <Mailbox waiting={message.trim() !== "" || posted > 0} posted={posted} />
      </div>
      <div className="post-desk">
        <form onSubmit={post} className="letter">
          <span aria-hidden className="letter-stamp">
            {open ? <Image src="/furkan.webp" alt="" width={72} height={72} /> : null}
          </span>
          <p className="letter-hello">{c.letter.greeting}</p>
          <label className="sr-only" htmlFor="letter-message">
            {c.letter.message}
          </label>
          <textarea
            id="letter-message"
            required
            maxLength={1500}
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={c.letter.placeholder}
            className="letter-lines"
          />
          <div className="letter-foot">
            <p className="min-w-0 flex-1">
              {c.letter.closing}
              <label className="sr-only" htmlFor="letter-name">
                {c.letter.name}
              </label>
              <input
                id="letter-name"
                autoComplete="name"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={c.letter.name}
                className="letter-name"
              />
            </p>
            <button type="submit" className="button rounded-full bg-host text-white">
              {c.letter.send}
            </button>
          </div>
          <p aria-live="polite" className="letter-note">
            {posted ? c.letter.sent : c.letter.note}
          </p>
        </form>
        <div>
          <p className="xp-lead">{c.summary}</p>
          <ul className="ways">
            {ways.map((way) => (
              <li key={way.name}>
                <a href={way.href} className="way" {...(way.href.startsWith("https") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <Mark mark={way.mark} colour={way.colour} drawn={open} />
                  <span className="min-w-0">
                    <span className="block text-dim">{way.name}</span>
                    <b>{way.value}</b>
                  </span>
                </a>
                {way.mark === "mail" ? (
                  <button type="button" onClick={copy} className="way-copy">
                    <span aria-live="polite">{copied ? c.copied : c.copy}</span>
                  </button>
                ) : null}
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

/** The flag goes up when there is something to collect. */
function Mailbox({ waiting, posted }: { waiting: boolean; posted: number }) {
  return (
    <svg aria-hidden viewBox="10 -14 300 350" className={`mailbox ${waiting ? "is-waiting" : ""}`}>
      <defs>
        <linearGradient id="mailbox-hull" x1="0.3" y1="0" x2="0.75" y2="1">
          <stop offset="0" stopColor="#62abf7" />
          <stop offset="0.45" stopColor="#1f6fcb" />
          <stop offset="1" stopColor="#124a8c" />
        </linearGradient>
        {/* Below this line the envelope is inside. */}
        <clipPath id="mailbox-slot">
          <rect x="-400" y="-500" width="1200" height="620" />
        </clipPath>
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
      {posted ? (
        <g clipPath="url(#mailbox-slot)">
          <g key={posted} className="envelope">
            <rect width="88" height="58" rx="5" fill="#fbfcf9" />
            <path d="M3 4l41 30L85 4" fill="none" stroke="#c3c9c4" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="44" cy="33" r="7" fill="#ff5a36" />
          </g>
        </g>
      ) : null}
    </svg>
  );
}
