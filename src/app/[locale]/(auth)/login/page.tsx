import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-forms";
import { AuthShell } from "@/components/auth/auth-shell";
import { getAuthCopy } from "@/features/auth/copy";
import { isLocale } from "@/lib/i18n/config";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getAuthCopy(locale);
  return (
    <AuthShell
      title={copy.login}
      description={
        locale === "id"
          ? "Lanjutkan perjalanan bersama komunitas."
          : "Continue your journey with the community."
      }
    >
      <AuthForm locale={locale} mode="login" />
    </AuthShell>
  );
}
