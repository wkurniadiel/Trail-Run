import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dictionary = await getDictionary(locale);

  return (
    <div lang={locale}>
      <a
        className="sr-only z-[100] rounded-md bg-background p-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        href="#main-content"
      >
        {dictionary.a11y.skipToContent}
      </a>
      <SiteHeader dictionary={dictionary} locale={locale} />
      {children}
      <SiteFooter dictionary={dictionary} />
      <MobileBottomNav dictionary={dictionary} locale={locale} />
    </div>
  );
}
