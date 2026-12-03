import { ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";

import { ForumManager } from "@/components/admin/forum-manager";
import { requireRole } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { isLocale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function AdminForumsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireRole("SUPER_ADMIN", locale);
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      forums: {
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          segment: true,
        },
      },
    },
  });
  return (
    <main id="main-content" className="min-h-screen bg-muted/25 pb-24">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="flex items-center gap-2 text-sm font-bold text-primary">
          <ShieldCheck className="size-4" /> Super Admin
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          Kelola kategori dan forum
        </h1>
        <p className="mt-2 text-muted-foreground">
          Perubahan dilakukan melalui endpoint terproteksi dan divalidasi
          kembali di server.
        </p>
        <div className="mt-8">
          <ForumManager categories={categories} />
        </div>
        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Struktur saat ini</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {categories.map((category) => (
              <article
                className="rounded-2xl border bg-card p-5"
                key={category.id}
              >
                <p className="text-xs font-bold tracking-wide text-primary uppercase">
                  {category.type.replace("_", " ")}
                </p>
                <h3 className="mt-1 text-lg font-bold">{category.name}</h3>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {category.forums.map((forum) => (
                    <li key={forum.id}>{forum.name}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
