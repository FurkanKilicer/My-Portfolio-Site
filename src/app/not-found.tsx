import type { Metadata } from "next";
import { NotFoundPage } from "@/components/NotFoundPage";
import tr from "@/locales/tr.json";

export const metadata: Metadata = {
  title: { absolute: tr.notFound.metaTitle },
  description: "Bu adres sitede yok. Ana sayfadan devam edebilirsin.",
  robots: { index: false, follow: true },
  alternates: {},
};

export default function NotFound() {
  return <NotFoundPage />;
}
