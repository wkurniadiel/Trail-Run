import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-forms";
import { AuthShell } from "@/components/auth/auth-shell";
import { getAuthCopy } from "@/features/auth/copy";
import { isLocale } from "@/lib/i18n/config";

export default async function ResetPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { token } = await searchParams;
  const copy = getAuthCopy(locale);
  return (
    <AuthShell title={copy.reset} description={copy.passwordHint}>
      <AuthForm locale={locale} mode="reset" token={token} />
    </AuthShell>
  );
}
