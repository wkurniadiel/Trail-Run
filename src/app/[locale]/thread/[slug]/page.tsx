import { Bookmark, Flag, Heart, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Card } from "@/components/ui/card";
import { prisma } from "@/infrastructure/db/prisma";
import { isLocale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const thread = await prisma.thread
    .findFirst({
      where: { slug, status: "PUBLISHED", deletedAt: null },
      include: {
        forum: true,
        author: { include: { profile: true } },
        comments: {
          where: { deletedAt: null },
          orderBy: { createdAt: "asc" },
          include: {
            author: { include: { profile: true } },
            _count: { select: { reactions: true } },
          },
        },
        _count: { select: { reactions: true, bookmarks: true } },
      },
    })
    .catch(() => null);
  if (!thread) notFound();
  return (
    <main id="main-content" className="min-h-screen bg-muted/25 pb-24">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <nav className="mb-6 text-sm text-muted-foreground">
          <Link className="hover:text-primary" href={`/${locale}/jelajahi`}>
            Jelajahi
          </Link>{" "}
          <span aria-hidden> / </span> {thread.forum.name}
        </nav>
        <article>
          <Card className="p-6 sm:p-9">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-forest-soft font-bold text-primary">
                {(
                  thread.author.profile?.displayName ??
                  thread.author.name ??
                  "A"
                ).slice(0, 1)}
              </span>
              <div>
                <p className="font-bold">
                  {thread.author.profile?.displayName ??
                    thread.author.name ??
                    "Anggota"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {new Intl.DateTimeFormat("id-ID", {
                    dateStyle: "long",
                  }).format(thread.createdAt)}{" "}
                  · {thread.forum.name}
                </p>
              </div>
            </div>
            {thread.isTripReport && (
              <p className="mt-7 inline-flex rounded-full bg-earth-soft px-3 py-1 text-xs font-bold text-earth-strong">
                Laporan perjalanan
              </p>
            )}
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {thread.title}
            </h1>
            <div className="mt-6 text-[1.05rem] leading-8 whitespace-pre-wrap text-foreground/85">
              {thread.content}
            </div>
            {(thread.type === "TRIP_REPORT" || thread.isTripReport) && (
              <>
                <dl className="mt-8 grid gap-4 rounded-2xl bg-muted p-5 text-sm sm:grid-cols-2">
                  {[
                    ["Gunung/lokasi", thread.mountainName],
                    ["Jalur", thread.trailName],
                    ["Ketinggian", thread.elevationM ? `${thread.elevationM} mdpl` : null],
                    ["Durasi", thread.durationMinutes ? `${thread.durationMinutes} menit` : null],
                    ["Kondisi jalur", thread.trailCondition],
                    ["Sumber air", thread.waterSources],
                    ["Sinyal komunikasi", thread.communicationSignal],
                    ["Perizinan/registrasi", thread.permitNotes],
                    ["Catatan keselamatan", thread.safetyNotes],
                  ].filter((item): item is [string, string] => Boolean(item[1])).map(([label, value]) => <div key={label}><dt className="font-bold">{label}</dt><dd className="mt-1 text-muted-foreground">{value}</dd></div>)}
                </dl>
                <aside className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100"><b>Peringatan:</b> Informasi kondisi jalur, cuaca, perizinan, dan akses dapat berubah. Selalu periksa informasi resmi dari pengelola setempat sebelum melakukan perjalanan. Informasi keselamatan pada posting pengguna bukan satu-satunya sumber untuk mengambil keputusan.</aside>
              </>
            )}
            {thread.type === "RUN_REPORT" && (
              <><dl className="mt-8 grid gap-4 rounded-2xl bg-muted p-5 text-sm sm:grid-cols-2">{[
                ["Jenis lari", thread.runType?.replaceAll("_", " ")],
                ["Jarak", thread.distanceKm ? `${String(thread.distanceKm)} km` : null],
                ["Durasi", thread.durationMinutes ? `${thread.durationMinutes} menit` : null],
                ["Pace", thread.averagePaceSeconds ? `${Math.floor(thread.averagePaceSeconds / 60)}:${String(thread.averagePaceSeconds % 60).padStart(2, "0")} /km` : null],
                ["Elevation gain", thread.elevationM ? `${thread.elevationM} m` : null],
                ["Lokasi", thread.location], ["Sepatu", thread.shoesUsed], ["Catatan latihan", thread.trainingNotes],
              ].filter((item): item is [string, string] => Boolean(item[1])).map(([label, value]) => <div key={label}><dt className="font-bold">{label}</dt><dd className="mt-1 text-muted-foreground">{value}</dd></div>)}</dl>
              {thread.forum.name.toLowerCase().includes("cedera") && <aside className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">Konten komunitas bukan diagnosis medis. Konsultasikan cedera atau keluhan kesehatan dengan tenaga kesehatan yang kompeten.</aside>}</>
            )}
            <div className="mt-8 flex items-center gap-5 border-t pt-5 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Heart className="size-4" />
                {thread._count.reactions} reaksi
              </span>
              <span className="flex items-center gap-2">
                <Bookmark className="size-4" />
                {thread._count.bookmarks} tersimpan
              </span>
              <button className="ml-auto flex items-center gap-2 hover:text-foreground">
                <Flag className="size-4" /> Laporkan
              </button>
            </div>
          </Card>
        </article>
        <section className="mt-8">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <MessageCircle className="size-5 text-primary" />{" "}
            {thread.comments.length} komentar
          </h2>
          <div className="mt-4 space-y-3">
            {thread.comments.map((comment) => (
              <Card className="p-5" key={comment.id}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold">
                    {comment.author.profile?.displayName ??
                      comment.author.name ??
                      "Anggota"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Intl.DateTimeFormat("id-ID", {
                      dateStyle: "medium",
                    }).format(comment.createdAt)}
                  </p>
                </div>
                <p className="mt-3 leading-7 whitespace-pre-wrap text-foreground/85">
                  {comment.content}
                </p>
                <p className="mt-4 text-xs text-muted-foreground">
                  {comment._count.reactions} reaksi
                </p>
              </Card>
            ))}
            {thread.comments.length === 0 && (
              <Card className="p-8 text-center text-muted-foreground">
                Belum ada komentar. Jadilah yang pertama berbagi pandangan.
              </Card>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
