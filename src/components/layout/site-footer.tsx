import { MountainSnow } from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionaries";

export function SiteFooter({ dictionary }: { dictionary: Dictionary }) {
  return (
    <footer className="border-t border-border bg-muted/40 pb-20 lg:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <MountainSnow aria-hidden="true" className="size-6 text-primary" />
          <div>
            <p className="font-bold">JelajahBareng</p>
            <p className="text-sm text-muted-foreground">
              {dictionary.footer.tagline}
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} JelajahBareng. {dictionary.footer.rights}
        </p>
      </div>
    </footer>
  );
}
