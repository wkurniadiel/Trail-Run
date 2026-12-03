import { notFound } from "next/navigation";
import { PrivacyForm } from "@/components/auth/privacy-form";
import { ProfileForm } from "@/components/auth/profile-form";
import { getAuthCopy } from "@/features/auth/copy";
import { getAccountProfile } from "@/features/profile/queries";
import { requireUser } from "@/infrastructure/auth/authorization";
import { isLocale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";
const allowed = [
  "HIKING",
  "CAMPING",
  "MOUNTAINEERING",
  "TRAIL_RUNNING",
  "ROAD_RUNNING",
  "JOGGING",
  "MARATHON",
  "ULTRAMARATHON",
  "RECOVERY",
  "NUTRITION",
] as const;
type Interest = (typeof allowed)[number];

export default async function ProfileSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const user = await requireUser(locale);
  const record = await getAccountProfile(user.id);
  if (!record.username || !record.displayName) notFound();
  const copy = getAuthCopy(locale);
  const interests = record.interests.filter((item): item is Interest =>
    (allowed as readonly string[]).includes(item),
  );
  return (
    <main id="main-content" className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-extrabold">{copy.profile}</h1>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.7fr]">
        <section className="rounded-3xl border bg-card p-6">
          <ProfileForm
            locale={locale}
            initial={{
              displayName: record.displayName,
              username: record.username,
              bio: record.bio ?? "",
              city: record.city ?? "",
              region: record.region ?? "",
              countryCode: record.countryCode ?? "ID",
              interests,
            }}
          />
        </section>
        <section className="h-fit rounded-3xl border bg-card p-6">
          <h2 className="mb-6 text-xl font-bold">{copy.privacy}</h2>
          <PrivacyForm
            locale={locale}
            initial={{
              profileVisibility: record.profileVisibility,
              activityVisibility: record.activityVisibility,
              allowMentions: record.allowMentions,
              emailNotifications: record.emailNotifications,
            }}
          />
        </section>
      </div>
    </main>
  );
}
