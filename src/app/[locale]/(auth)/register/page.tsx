import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-forms";
import { AuthShell } from "@/components/auth/auth-shell";
import { getAuthCopy } from "@/features/auth/copy";
import { isLocale } from "@/lib/i18n/config";

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getAuthCopy(locale);
  return (
    <AuthShell
      title={copy.register}
      description={
        locale === "id"
          ? "Bangun profilmu dan temukan teman seperjalanan."
          : "Build your profile and find people to explore with."
      }
    >
      <AuthForm locale={locale} mode="register" />
    </AuthShell>
  );
}
