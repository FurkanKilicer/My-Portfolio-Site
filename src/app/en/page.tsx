import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";
import { JsonLd } from "@/components/JsonLd";
import { getJsonLd, getMetadata } from "@/lib/seo";

export const metadata: Metadata = getMetadata("en");

export default function EnglishHome() {
  return (
    <>
      <JsonLd data={getJsonLd("en")} />
      <HomePage locale="en" />
    </>
  );
}
