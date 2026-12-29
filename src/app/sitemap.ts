import type { MetadataRoute } from "next";
import { PATHS } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const tr = new URL(PATHS.tr, getSiteUrl()).href;
  const en = new URL(PATHS.en, getSiteUrl()).href;
  return [tr, en].map((url) => ({
    url,
    alternates: { languages: { tr, en, "x-default": en } },
  }));
}
