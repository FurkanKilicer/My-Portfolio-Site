/*
 * The personal part of the About page. The CV is a PLACEHOLDER until it has a real value.
 */

/** Example: "/furkan-kilicer-cv.pdf". While null, the CV tile says it is coming. */
export const CV_URL: string | null = null;

/** Marks from the official sites, on square tiles, by the first word of the name. Without one, the first letter is shown. */
export const LOGOS: Record<string, string> = {
  Kartega: "/about/kartega.svg",
  Kodluyoruz: "/about/kodluyoruz.webp",
  Optimist: "/about/optimist-hub.svg",
  Nişantaşı: "/about/nisantasi.webp",
};

/** Projects on the washing line, by `slug`, with a 4:5 picture or a phone screenshot. The line is laid out for four. */
export const FEATURED = [
  { slug: "azerlotereya", image: "/products/mobile/azerlotereya.webp" },
  { slug: "gain", image: "/products/mobile/gain.webp" },
  { slug: "hyundai", image: "/about/hyundai.webp" },
  { slug: "sansgroup", image: "/products/mobile/sansgroup.webp" },
];

/** `image`: poster, 2:3. Matrix is small (260 px wide); replace it when a larger one turns up. */
export const FILMS = [
  { title: "Interstellar", year: 2014, image: "/about/films/interstellar.webp" },
  { title: "Matrix", year: 1999, image: "/about/films/matrix.webp" },
  { title: "Dune", year: 2021, image: "/about/films/dune.webp" },
];
