import type { Metadata } from "next";

import type { Locale } from "@/lib/i18n/config";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export function createMetadata(locale: Locale): Metadata {
  const isIndonesian = locale === "id";
  const title = "JelajahBareng — Temukan teman, rute, dan cerita";
  const description = isIndonesian
    ? "Komunitas pendaki dan pelari untuk berbagi rute, cerita, kegiatan, dan pengetahuan."
    : "A community for hikers and runners to share routes, stories, events, and knowledge.";

  return {
    metadataBase: new URL(appUrl),
    title: { default: title, template: "%s | JelajahBareng" },
    description,
    alternates: {
      canonical: `/${locale}`,
      languages: { id: "/id", en: "/en" },
    },
    openGraph: {
      title,
      description,
      locale: isIndonesian ? "id_ID" : "en_US",
      type: "website",
      siteName: "JelajahBareng",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
