import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-forms";
import { AuthShell } from "@/components/auth/auth-shell";
import { getAuthCopy } from "@/features/auth/copy";
import { isLocale } from "@/lib/i18n/config";

export default async function VerifyPage({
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
    <AuthShell
      title={copy.verify}
      description={
        locale === "id"
          ? "Konfirmasi alamat email untuk mengaktifkan akun."
          : "Confirm your email address to activate the account."
      }
    >
      <AuthForm locale={locale} mode="verify" token={token} />
    </AuthShell>
  );
}
