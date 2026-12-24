/**
 * Everything lying on the lawn. `id` is the URL hash and the panel it opens,
 * `desktop` and `mobile` are resting places as fractions of the screen.
 * The 3D shapes are made by scripts/toys, in this order.
 */
export const LAWN_ITEMS = [
  { id: "about", desktop: [0.14, 0.24], mobile: [0.19, 0.53] },
  { id: "architecture", desktop: [0.5, 0.17], mobile: [0.5, 0.51] },
  { id: "expertise", desktop: [0.86, 0.24], mobile: [0.81, 0.53] },
  { id: "experience", desktop: [0.2, 0.76], mobile: [0.19, 0.79] },
  { id: "projects", desktop: [0.5, 0.8], mobile: [0.5, 0.77] },
  { id: "contact", desktop: [0.8, 0.76], mobile: [0.81, 0.79] },
] as const;

export type LawnId = (typeof LAWN_ITEMS)[number]["id"];

/** From left to right in the strip: who, then the work, then how to get in touch. */
export const ORDER: LawnId[] = ["about", "projects", "architecture", "experience", "expertise", "contact"];

export type Side = "left" | "right" | "top" | "bottom";

/** Where each page lies around the lawn. Project pages are not listed: they are on the left. */
export const SIDES: Record<string, Side> = {
  about: "top",
  experience: "bottom",
  projects: "bottom",
  expertise: "right",
  contact: "right",
};

/** Bare ground around the lawn, in px. */
export const RIM = 14;

/** How much of the screen the lawn keeps while a page is open: a share of it, but at least `min` px. */
const STRIP = { x: { share: 0.15, min: 128 }, y: { share: 0.17, min: 136 } };

/** The strip on a screen of this size, in px. On phones (below 768 px) a page to the left or right takes the whole screen. */
export const stripOf = (width: number, height: number) => ({
  x: width < 768 ? 0 : Math.max(STRIP.x.share * width, STRIP.x.min),
  y: Math.max(STRIP.y.share * height, STRIP.y.min),
});

/** The same sizes for the stylesheet. */
export const STRIP_SIZES = {
  "--rim": `${RIM}px`,
  // 0 up to 767 px
  "--strip-x": `min(max(${STRIP.x.share * 100}vw, ${STRIP.x.min}px), max(0px, 100vw - 767px) * 999)`,
  "--strip-y": `max(${STRIP.y.share * 100}dvh, ${STRIP.y.min}px)`,
} as React.CSSProperties;

export const sideOf = (id: string): Side => SIDES[id] ?? "left";
