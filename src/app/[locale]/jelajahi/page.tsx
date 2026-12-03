import {
  CalendarDays,
  Compass,
  Footprints,
  Map,
  MessageCircle,
  Mountain,
  Route,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Card } from "@/components/ui/card";
import { getDiscoveryData } from "@/features/discovery/queries";
import { isLocale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function ExplorePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const result = await getDiscoveryData();
  const data = result;

  return (
    <main id="main-content" className="min-h-screen bg-muted/25 pb-24">
      <section className="border-b bg-forest-deep text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-emerald-200">
            <Compass className="size-4" /> Jelajahi JelajahBareng
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            Temukan jalur, obrolan, dan teman seperjalanan.
          </h1>
          <p className="mt-4 max-w-2xl text-white/75">
            Satu tempat untuk pecinta alam dan pelari menemukan informasi
            tepercaya serta kegiatan di sekitar mereka.
          </p>
          {!result.connected && (
            <p className="mt-5 inline-flex rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/70">
              Mode pratinjau · hubungkan PostgreSQL untuk data komunitas
              langsung
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        <Section
          title="Diskusi terbaru"
          description="Tanya, berbagi pengalaman, dan bantu anggota lain."
          icon={MessageCircle}
          action={`/${locale}/login`}
          actionLabel="Buat thread"
        >
          <div className="divide-y overflow-hidden rounded-3xl border bg-card">
            {data.threads.map((item) => (
              <Link
                className="block p-5 transition-colors hover:bg-muted/50 sm:p-6"
                href={`/${locale}/thread/${item.slug}`}
                key={item.slug}
              >
                <p className="text-xs font-bold tracking-wide text-primary uppercase">
                  {item.forum.name}
                </p>
                <h3 className="mt-2 text-lg font-bold">{item.title}</h3>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                  <span>oleh {item.author.name ?? "Anggota"}</span>
                  <span>{item._count.comments} komentar</span>
                  <span>{item._count.reactions} reaksi</span>
                </div>
              </Link>
            ))}
          </div>
        </Section>

        <Section
          title="Rute pilihan"
          description="Rute pendakian dan lari yang dibagikan komunitas."
          icon={Route}
        >
          <div className="grid gap-4 md:grid-cols-2">
            {data.routes.map((item) => (
              <Card className="overflow-hidden" key={item.slug}>
                <div className="h-2 bg-gradient-to-r from-primary to-sky-strong" />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <span className="rounded-full bg-forest-soft px-3 py-1 text-xs font-bold text-primary">
                      {item.segment === "RUNNING" ? "Lari" : "Pendakian"}
                    </span>
                    <Map className="size-5 text-muted-foreground" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold">{item.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                  <div className="mt-5 flex gap-5 border-t pt-4 text-sm">
                    <span>
                      <b>{String(item.distanceKm)} km</b>
                      <small className="block text-muted-foreground">
                        Jarak
                      </small>
                    </span>
                    <span>
                      <b>{item.elevationM ?? 0} m</b>
                      <small className="block text-muted-foreground">
                        Elevasi
                      </small>
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Section>

        <div id="komunitas" className="scroll-mt-24">
          <Section
            title="Komunitas lokal"
            description="Bergerak rutin bersama orang-orang di kotamu."
            icon={Users}
          >
            <div className="grid gap-4 md:grid-cols-2">
              {data.communities.map((item) => (
                <Card className="p-6" key={item.slug}>
                  <div className="flex gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-forest-soft text-primary">
                      {item.segment === "RUNNING" ? (
                        <Footprints />
                      ) : (
                        <Mountain />
                      )}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">
                        {item.city ?? "Indonesia"}
                      </p>
                      <h3 className="mt-1 text-lg font-bold">{item.name}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {item.description}
                      </p>
                      <p className="mt-4 text-sm font-semibold">
                        {item._count.members} anggota · {item._count.events}{" "}
                        kegiatan
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Section>
        </div>

        <Section
          title="Kegiatan mendatang"
          description="Temukan teman mendaki atau berlari di kegiatan terbuka."
          icon={CalendarDays}
        >
          <div className="grid gap-4 md:grid-cols-2">
            {data.events.map((item) => (
              <Card className="p-6" key={item.slug}>
                <p className="text-sm font-bold text-primary">
                  {new Intl.DateTimeFormat("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(item.startsAt)}
                </p>
                <h3 className="mt-2 text-xl font-bold">{item.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {item.location}
                </p>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
                <div className="mt-5 flex items-center justify-between border-t pt-4 text-sm">
                  <span>
                    {item._count.participants}
                    {item.capacity ? ` / ${item.capacity}` : ""} peserta
                  </span>
                  <Link
                    className="font-bold text-primary"
                    href={`/${locale}/login`}
                  >
                    Ikut kegiatan →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      </div>
    </main>
  );
}

function Section({
  title,
  description,
  icon: Icon,
  action,
  actionLabel,
  children,
}: {
  title: string;
  description: string;
  icon: typeof Compass;
  action?: string;
  actionLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-primary">
            <Icon className="size-4" /> Komunitas
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-muted-foreground">{description}</p>
        </div>
        {action && (
          <Link
            className="hidden rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground sm:block"
            href={action}
          >
            {actionLabel}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
