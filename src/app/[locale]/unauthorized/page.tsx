import Link from "next/link";
export default async function UnauthorizedPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <main className="grid min-h-[70dvh] place-items-center px-4 text-center">
      <div>
        <p className="font-bold text-primary">403</p>
        <h1 className="mt-2 text-3xl font-extrabold">Akses tidak tersedia</h1>
        <p className="mt-3 text-muted-foreground">
          Akun Anda tidak memiliki izin untuk halaman ini.
        </p>
        <Link
          className="mt-7 inline-flex rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground"
          href={`/${locale}`}
        >
          Kembali
        </Link>
      </div>
    </main>
  );
}
