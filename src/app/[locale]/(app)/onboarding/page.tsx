import { notFound } from "next/navigation";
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

export default async function OnboardingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const user = await requireUser(locale);
  const record = await getAccountProfile(user.id);
  const copy = getAuthCopy(locale);
  const fallback =
    record.email
      .split("@")[0]
      ?.replace(/[^a-z0-9_]/g, "")
      .slice(0, 18) || "explorer";
  const interests = record.interests.filter((item): item is Interest =>
    (allowed as readonly string[]).includes(item),
  );
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-3xl border bg-card p-6 sm:p-8">
        <p className="text-sm font-bold text-primary">1 / 1</p>
        <h1 className="mt-2 text-3xl font-extrabold">{copy.profile}</h1>
        <p className="mt-2 text-muted-foreground">
          {locale === "id"
            ? "Bantu kami menyesuaikan rute dan diskusi untukmu."
            : "Help us tailor routes and discussions for you."}
        </p>
        <div className="mt-8">
          <ProfileForm
            locale={locale}
            initial={{
              displayName: record.displayName ?? record.name ?? "",
              username: record.username ?? fallback,
              bio: record.bio ?? "",
              city: record.city ?? "",
              region: record.region ?? "",
              countryCode: record.countryCode ?? "ID",
              interests,
            }}
          />
        </div>
      </div>
    </main>
  );
}
