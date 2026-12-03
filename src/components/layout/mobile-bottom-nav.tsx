"use client";

import { BookOpen, Compass, Home, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function MobileBottomNav({
  dictionary,
  locale,
}: {
  dictionary: Dictionary;
  locale: Locale;
}) {
  const [activeSection, setActiveSection] = useState("home");
  const items = [
    {
      label: dictionary.nav.home,
      icon: Home,
      href: `/${locale}#home`,
      id: "home",
    },
    {
      label: dictionary.nav.explore,
      icon: Compass,
      href: `/${locale}/jelajahi`,
      id: "explore",
    },
    {
      label: dictionary.nav.community,
      icon: Users,
      href: `/${locale}/jelajahi#komunitas`,
      id: "community",
    },
    {
      label: dictionary.nav.articles,
      icon: BookOpen,
      href: `/${locale}#articles`,
      id: "articles",
    },
  ];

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
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="grid h-16 grid-cols-4">
        {items.map(({ label, icon: Icon, href, id }) => (
          <Link
            aria-current={activeSection === id ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-col items-center justify-center gap-1 text-[0.65rem] font-medium transition-colors hover:text-primary",
              activeSection === id ? "text-primary" : "text-muted-foreground",
            )}
            href={href}
            key={href}
          >
            <span
              className={cn(
                "grid size-7 place-items-center rounded-lg",
                activeSection === id && "bg-forest-soft",
              )}
            >
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
