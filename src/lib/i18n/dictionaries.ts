import "server-only";

import type { Locale } from "@/lib/i18n/config";

const dictionaries = {
  id: () => import("@/messages/id.json").then((module) => module.default),
  en: () => import("@/messages/en.json").then((module) => module.default),
} satisfies Record<Locale, () => Promise<Dictionary>>;

export type Dictionary = typeof import("@/messages/id.json");

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
