import { MESSAGES } from "@/lib/seo";
import { shareImage } from "@/lib/share-image";

export const alt = MESSAGES.en.meta.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function EnglishOpenGraphImage() {
  return shareImage("Product interfaces with React, Next.js and TypeScript. Istanbul.");
}
