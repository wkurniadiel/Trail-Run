import {
  CalendarDays,
  ChevronRight,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { getServerSession } from "next-auth";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { HeroPanorama } from "@/components/home/hero-panorama";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getHomepageData,
  normalizeHomepageFeed,
} from "@/features/discovery/homepage";
import { authOptions } from "@/infrastructure/auth/options";
import { isLocale } from "@/lib/i18n/config";
import { createMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ feed?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? createMetadata(locale) : {};
}

export const dynamic = "force-dynamic";

export default async function Homepage({ params, searchParams }: PageProps) {
  const [{ locale }, query, session] = await Promise.all([
    params,
    searchParams,
    getServerSession(authOptions),
  ]);
  if (!isLocale(locale)) notFound();
  const feed = normalizeHomepageFeed(query.feed);
  const data = await getHomepageData(feed);
  const tabs = [
    ["for-you", "Untukmu"],
    ["trending", "Trending"],
    ["latest", "Terbaru"],
    ["following", "Mengikuti"],
  ] as const;

  return (
    <main id="main-content" className="min-h-screen bg-muted/20 pb-24">
      <section
        id="home"
        className="relative isolate overflow-hidden bg-forest-deep text-white"
      >
        <HeroPanorama />
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-emerald-950/85 via-emerald-950/55 to-emerald-950/10" />
        <div className="pointer-events-none relative z-20 mx-auto flex min-h-[410px] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-bold text-emerald-200">
              <Sparkles className="size-4" /> Komunitas alam bebas dan running
              Indonesia
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">
              Temukan jalur. Bagikan cerita. Bergerak bersama.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/80">
              Diskusi, komunitas, dan kegiatan untuk pecinta alam serta pelari
              dari seluruh Indonesia.
            </p>
            <form
              action={`/${locale}/search`}
              className="pointer-events-auto mt-7 flex max-w-xl rounded-2xl bg-white p-1.5 text-foreground shadow-xl"
              role="search"
            >
              <Search className="ml-3 size-5 self-center text-muted-foreground" />
              <input
                aria-label="Cari JelajahBareng"
                className="min-w-0 flex-1 bg-transparent px-3 py-3 outline-none"
                name="q"
                placeholder="Cari thread, komunitas, event, atau rute..."
                required
              />
              <button className="rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground">
                Cari
              </button>
            </form>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)_290px] lg:px-8">
        <aside className="hidden lg:block">
          <Card className="sticky top-24 p-4">
            <h2 className="px-2 font-extrabold">Kategori</h2>
            <nav className="mt-3 space-y-1" aria-label="Kategori forum">
              {data.categories.map((category) => (
                <Link
                  className="flex items-center justify-between rounded-xl px-2 py-2.5 text-sm font-semibold hover:bg-muted"
                  href={`/${locale}/forum/${category.slug}`}
                  key={category.id}
                >
                  {category.name}
                  <span className="text-xs text-muted-foreground">
                    {category.forums.length}
                  </span>
                </Link>
              ))}
              {data.categories.length === 0 && (
                <p className="px-2 py-3 text-sm text-muted-foreground">
                  Belum ada kategori aktif.
                </p>
              )}
            </nav>
          </Card>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-primary">Feed komunitas</p>
              <h2 className="text-2xl font-extrabold">Diskusi pilihan</h2>
            </div>
            {session?.user?.id && (
              <Link className={buttonVariants()} href={`/${locale}/thread/new`}>
                <Plus className="size-4" /> Buat thread
              </Link>
            )}
          </div>
          <nav
            className="mt-5 flex gap-2 overflow-x-auto border-b pb-3"
            aria-label="Filter feed"
          >
            {tabs.map(([value, label]) => (
              <Link
                aria-current={feed === value ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-sm font-bold",
                  feed === value
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground",
                )}
                href={`/${locale}?feed=${value}`}
                key={value}
              >
                {label}
              </Link>
            ))}
          </nav>
          {feed === "following" && !session?.user?.id && (
            <Card className="mt-4 p-4 text-sm text-muted-foreground">
              Masuk untuk melihat konten dari kategori dan pengguna yang kamu
              ikuti.
            </Card>
          )}
          <div className="mt-4 divide-y overflow-hidden rounded-2xl border bg-card">
            {data.feedThreads.map((thread) => (
              <ThreadRow key={thread.id} locale={locale} thread={thread} />
            ))}
            {data.feedThreads.length === 0 && (
              <Empty label="Belum ada thread pada feed ini." />
            )}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <ThreadList
              title="Thread terbaru"
              threads={data.latest}
              locale={locale}
            />
            <ThreadList
              title="Belum terjawab"
              threads={data.unanswered}
              locale={locale}
            />
          </div>
        </div>

        <aside className="space-y-5">
          <SideList
            icon={CalendarDays}
            title="Event terdekat"
            empty="Belum ada event mendatang."
          >
            {data.events.map((event) => (
              <div className="border-b py-3 last:border-0" key={event.id}>
                <p className="text-xs font-bold text-primary">
                  {new Intl.DateTimeFormat("id-ID", {
                    day: "numeric",
                    month: "short",
                  }).format(event.startsAt)}
                </p>
                <p className="mt-1 font-bold">{event.title}</p>
                <p className="text-xs text-muted-foreground">
                  {event.location} · {event._count.participants} peserta
                </p>
              </div>
            ))}
          </SideList>
          <SideList
            icon={Users}
            title="Komunitas aktif"
            empty="Belum ada komunitas."
          >
            {data.communities.map((community) => (
              <div className="border-b py-3 last:border-0" key={community.id}>
                <p className="font-bold">{community.name}</p>
                <p className="text-xs text-muted-foreground">
                  {community.city ?? "Indonesia"} · {community._count.members}{" "}
                  anggota
                </p>
              </div>
            ))}
          </SideList>
          <SideList
            icon={Sparkles}
            title="Kontributor"
            empty="Belum ada kontributor."
          >
            {data.contributors.map((user) => (
              <Link
                className="block border-b py-3 last:border-0"
                href={
                  user.profile?.username
                    ? `/${locale}/users/${user.profile.username}`
                    : `/${locale}`
                }
                key={user.id}
              >
                <p className="font-bold">
                  {user.profile?.displayName ?? user.name ?? "Anggota"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {user._count.threads} thread · {user._count.comments} komentar
                </p>
              </Link>
            ))}
          </SideList>
        </aside>
      </div>
    </main>
  );
}

type ThreadItem = Awaited<
  ReturnType<typeof getHomepageData>
>["feedThreads"][number];

function ThreadRow({ thread, locale }: { thread: ThreadItem; locale: string }) {
  return (
    <article className="p-5 transition-colors hover:bg-muted/40 sm:p-6">
      <p className="text-xs font-bold tracking-wide text-primary uppercase">
        {thread.forum.category?.name ?? thread.forum.name}
      </p>
      <Link
        className="mt-2 block text-lg font-extrabold hover:text-primary"
        href={`/${locale}/thread/${thread.slug}`}
      >
        {thread.title}
      </Link>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
        {thread.content}
      </p>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span>
          {thread.author.profile?.displayName ??
            thread.author.name ??
            "Anggota"}
        </span>
        <span>{thread._count.comments} komentar</span>
        <span>{thread._count.reactions} reaksi</span>
      </div>
    </article>
  );
}

function ThreadList({
  title,
  threads,
  locale,
}: {
  title: string;
  threads: ThreadItem[];
  locale: string;
}) {
  return (
    <section>
      <h2 className="flex items-center gap-2 text-lg font-extrabold">
        <MessageCircle className="size-4 text-primary" /> {title}
      </h2>
      <Card className="mt-3 divide-y p-2">
        {threads.map((thread) => (
          <Link
            className="flex items-center justify-between gap-3 rounded-xl p-3 hover:bg-muted"
            href={`/${locale}/thread/${thread.slug}`}
            key={thread.id}
          >
            <span className="line-clamp-2 text-sm font-bold">
              {thread.title}
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        ))}
        {threads.length === 0 && <Empty label="Belum ada thread." />}
      </Card>
    </section>
  );
}

function SideList({
  icon: Icon,
  title,
  empty,
  children,
}: {
  icon: typeof Users;
  title: string;
  empty: string;
  children: React.ReactNode;
}) {
  const hasChildren = Array.isArray(children)
    ? children.length > 0
    : Boolean(children);
  return (
    <Card className="p-5">
      <h2 className="flex items-center gap-2 font-extrabold">
        <Icon className="size-4 text-primary" /> {title}
      </h2>
      <div className="mt-2">
        {hasChildren ? (
          children
        ) : (
          <p className="py-4 text-sm text-muted-foreground">{empty}</p>
        )}
      </div>
    </Card>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <p className="p-6 text-center text-sm text-muted-foreground">{label}</p>
  );
}
