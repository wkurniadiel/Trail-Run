import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="text-sm font-bold tracking-widest text-primary uppercase">
          404
        </p>
        <h1 className="mt-3 text-4xl font-extrabold">
          Jalur ini belum ditemukan
        </h1>
        <p className="mt-4 text-muted-foreground">
          Kembali ke titik awal dan coba rute lainnya.
        </p>
        <Link
          className="mt-8 inline-flex rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground"
          href="/id"
        >
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
