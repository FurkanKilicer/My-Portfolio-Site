/*
 * The personal part of the About page. The CV and the photos are PLACEHOLDERS until they have real values:
 * put pictures in public/about/ and fill in the fields. Entries without an image show a sample
 * drawing marked "Örnek" / "Sample". Add or remove entries freely.
 */

type Text = { tr: string; en: string };

/** Example: "/furkan-kilicer-cv.pdf". While null, the CV tile says it is coming. */
export const CV_URL: string | null = null;

/** Marks from the official sites, on square tiles, by the first word of the name. Without one, the first letter is shown. */
export const LOGOS: Record<string, string> = {
  Kartega: "/about/kartega.svg",
  Kodluyoruz: "/about/kodluyoruz.webp",
  Optimist: "/about/optimist-hub.svg",
  Nişantaşı: "/about/nisantasi.webp",
};

export const PHOTOS: { image?: string; caption?: Text }[] = [{}, {}, {}, {}];

/** `image`: poster, 2:3. Matrix is small (260 px wide); replace it when a larger one turns up. */
export const FILMS = [
  { title: "Interstellar", year: 2014, image: "/about/films/interstellar.webp" },
  { title: "Matrix", year: 1999, image: "/about/films/matrix.webp" },
  { title: "Dune", year: 2021, image: "/about/films/dune.webp" },
];
