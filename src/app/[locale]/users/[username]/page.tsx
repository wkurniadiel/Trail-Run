import { MapPin, UserRound } from "lucide-react";
import { notFound } from "next/navigation";
import { getPublicProfile } from "@/features/profile/queries";
import { isLocale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";
export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ locale: string; username: string }>;
}) {
  const { locale, username } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await getPublicProfile(username);
  if (!profile) notFound();
  return (
    <main id="main-content" className="mx-auto max-w-4xl px-4 py-12">
      <section className="rounded-3xl border bg-card p-7">
        <span className="grid size-20 place-items-center rounded-full bg-forest-soft text-primary">
          <UserRound className="size-9" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold">{profile.display_name}</h1>
        <p className="text-muted-foreground">
          @{profile.username} · {profile.role}
        </p>
        {(profile.city || profile.region) && (
          <p className="mt-4 flex items-center gap-2 text-sm">
            <MapPin className="size-4" />
            {[profile.city, profile.region].filter(Boolean).join(", ")}
          </p>
        )}
        {profile.bio && (
          <p className="mt-5 max-w-2xl leading-7">{profile.bio}</p>
        )}
      </section>
    </main>
  );
}
