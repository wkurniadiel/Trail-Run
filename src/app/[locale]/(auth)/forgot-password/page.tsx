import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-forms";
import { AuthShell } from "@/components/auth/auth-shell";
import { getAuthCopy } from "@/features/auth/copy";
import { isLocale } from "@/lib/i18n/config";

export default async function ForgotPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getAuthCopy(locale);
  return (
    <AuthShell
      title={copy.forgotTitle}
      description={
        locale === "id"
          ? "Kami akan mengirim tautan satu kali jika akun ditemukan."
          : "We will send a one-time link if the account is found."
      }
    >
      <AuthForm locale={locale} mode="forgot" />
    </AuthShell>
  );
}
