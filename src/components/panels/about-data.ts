import type { Locale } from "@/i18n/config";

/*
 * The personal part of the About page.
 */

/** The CV in the language of the page. The files are in public/. */
export const CV_URL: Record<Locale, string> = {
  tr: "/furkan-kilicer-cv-tr.pdf",
  en: "/furkan-kilicer-cv-en.pdf",
};

/** Marks from the official sites, on square tiles, by the first word of the name. Without one, the first letter is shown. */
export const LOGOS: Record<string, string> = {
  Kartega: "/about/kartega.svg",
  Kodluyoruz: "/about/kodluyoruz.webp",
  Optimist: "/about/optimist-hub.svg",
  Nişantaşı: "/about/nisantasi.webp",
};

/** Featured projects on the About page, by `slug`; `on` is the text colour that reads on `colour`. */
export const FEATURED = [
  { slug: "hyundai", colour: "#2b3fff", on: "#fff" },
  { slug: "laviya", colour: "#ff8fc0", on: "#101418" },
  { slug: "ahenka", colour: "#ffc21a", on: "#101418" },
  { slug: "diamond-ppf", colour: "#00b383", on: "#101418" },
];

/** `image`: poster, 2:3. Matrix is small (260 px wide); replace it when a larger one turns up. */
export const FILMS = [
  { title: "Interstellar", year: 2014, image: "/about/films/interstellar.webp" },
  { title: "Matrix", year: 1999, image: "/about/films/matrix.webp" },
  { title: "Dune", year: 2021, image: "/about/films/dune.webp" },
];
