import { MountainSnow } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main
      id="main-content"
      className="grid min-h-[calc(100dvh-4rem)] place-items-center bg-muted/35 px-4 py-12"
    >
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <span className="mb-6 grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <MountainSnow aria-hidden="true" />
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
        <div className="mt-7">{children}</div>
      </section>
    </main>
  );
}
