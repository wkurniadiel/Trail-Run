"use client";

import { MountainSnow } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { AuthMenu } from "@/components/auth/auth-menu";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function SiteHeader({
  dictionary,
  locale,
}: {
  dictionary: Dictionary;
  locale: Locale;
}) {
  const [activeSection, setActiveSection] = useState("home");
  const alternateLocale = locale === "id" ? "en" : "id";
  const items = [
    [dictionary.nav.home, `/${locale}#home`, "home"],
    [dictionary.nav.explore, `/${locale}/jelajahi`, "explore"],
    [dictionary.nav.community, `/${locale}/jelajahi#komunitas`, "community"],
    [dictionary.nav.articles, `/${locale}#articles`, "articles"],
  ] as const;

  useEffect(() => {
    const sections = ["home", "explore", "community", "articles"]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-20% 0px -60%", threshold: [0, 0.2, 0.5] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          className="flex items-center gap-2 font-bold tracking-tight"
          href={`/${locale}`}
        >
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <MountainSnow aria-hidden="true" className="size-5" />
          </span>
          <span>JelajahBareng</span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {items.map(([label, href, id]) => (
            <Link
              aria-current={activeSection === id ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                activeSection === id
                  ? "bg-forest-soft text-primary"
                  : "text-muted-foreground",
              )}
              href={href}
              key={href}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Link
            aria-label={dictionary.nav.changeLanguage}
            className="rounded-full px-3 py-2 text-sm font-semibold uppercase hover:bg-muted"
            href={`/${alternateLocale}`}
            hrefLang={alternateLocale}
          >
            {alternateLocale}
          </Link>
          <ThemeToggle label={dictionary.nav.changeTheme} />
          <AuthMenu joinLabel={dictionary.nav.join} locale={locale} />
        </div>
      </div>
    </header>
  );
}
