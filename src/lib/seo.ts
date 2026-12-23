import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { getSiteUrl } from "@/lib/site";
import en from "@/locales/en.json";
import tr from "@/locales/tr.json";

export const MESSAGES: Record<Locale, Messages> = { tr, en };
/** Every language has its own address, so each can be found on its own. */
export const PATHS: Record<Locale, string> = { tr: "/", en: "/en" };

export const PERSON_NAME = "Furkan Kılıçer";
/** Google sonuçlarındaki site adı (favicon yanındaki satır). Alan adı yazılmaz. */
export const SITE_NAME = "Furkan Kılıçer — Portfolyo";
export const SITE_TITLE = tr.meta.title;
export const SITE_TITLE_TEMPLATE = "%s · Furkan Kılıçer";
export const SITE_DESCRIPTION = tr.meta.description;

export const PERSON = {
  name: PERSON_NAME,
  jobTitle: "Senior Frontend Developer",
  email: "furkn.klcr@gmail.com",
  telephone: "+90 534 014 40 53",
  locality: "İstanbul",
  country: "TR",
  employer: "Kartega Yazılım ve Danışmanlık A.Ş.",
  employerUrl: "https://www.kartega.com/",
  university: "Nişantaşı Üniversitesi",
  linkedin: "https://www.linkedin.com/in/furkan-kilicer/",
  github: "https://github.com/furkan-kilicer",
} as const;

export function getMetadata(locale: Locale): Metadata {
  const siteUrl = getSiteUrl();
  const { title, description } = MESSAGES[locale].meta;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      absolute: title,
      template: SITE_TITLE_TEMPLATE,
    },
    description,
    applicationName: SITE_NAME,
    authors: [{ name: PERSON.name, url: PERSON.linkedin }],
    creator: PERSON.name,
    publisher: PERSON.name,
    keywords: [
      "Furkan Kılıçer",
      "Senior Frontend Developer",
      "React",
      "Next.js",
      "TypeScript",
      "Kartega",
      "İstanbul",
    ],
    category: "technology",
    referrer: "origin-when-cross-origin",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical: PATHS[locale],
      languages: { ...PATHS, "x-default": PATHS.tr },
    },
    icons: {
      icon: [
        { url: "/favicon.ico", type: "image/x-icon" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      ],
      apple: [
        { url: "/apple-icon-180x180.png", sizes: "180x180", type: "image/png" },
      ],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "profile",
      firstName: "Furkan",
      lastName: "Kılıçer",
      locale: locale === "tr" ? "tr_TR" : "en_US",
      alternateLocale: [locale === "tr" ? "en_US" : "tr_TR"],
      url: PATHS[locale],
      siteName: SITE_NAME,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function getJsonLd(locale: Locale) {
  const siteUrl = getSiteUrl();
  const t = MESSAGES[locale];
  const url = new URL(PATHS[locale], siteUrl).href;
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: `${siteUrl}/`,
        name: SITE_NAME,
        alternateName: [PERSON_NAME, "Furkan Kilicer"],
        inLanguage: ["tr", "en"],
        publisher: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: PERSON.name,
        alternateName: "Furkan Kilicer",
        url: `${siteUrl}/`,
        description: t.contact.faq.items[0].answer,
        jobTitle: PERSON.jobTitle,
        email: PERSON.email,
        telephone: PERSON.telephone,
        image: `${siteUrl}/furkan.webp`,
        address: {
          "@type": "PostalAddress",
          addressLocality: PERSON.locality,
          addressCountry: PERSON.country,
        },
        worksFor: {
          "@type": "Organization",
          name: PERSON.employer,
          url: PERSON.employerUrl,
        },
        alumniOf: { "@type": "CollegeOrUniversity", name: PERSON.university },
        knowsLanguage: ["tr", "en"],
        sameAs: [PERSON.linkedin, PERSON.github],
        // Interface, architecture and performance; the AI tools say little about a person
        knowsAbout: t.expertise.groups.slice(0, 3).flatMap((group) => group.items),
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#webpage`,
        url,
        name: t.meta.title,
        description: t.meta.description,
        inLanguage: locale,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
      },
      {
        // The same questions and answers are on the Contact page
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: locale,
        isPartOf: { "@id": `${url}#webpage` },
        about: { "@id": personId },
        mainEntity: t.contact.faq.items.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
}
