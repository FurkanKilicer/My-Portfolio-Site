import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

/** Open to everyone, the crawlers of AI search included. */
export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
