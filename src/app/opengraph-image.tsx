import { SITE_TITLE } from "@/lib/seo";
import { shareImage } from "@/lib/share-image";

export const alt = SITE_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return shareImage("React, Next.js ve TypeScript ile ürün arayüzleri. İstanbul.");
}
