import { Activity } from "lucide-react";
import { notFound } from "next/navigation";

import { PaceCalculator } from "@/components/running/pace-calculator";
import { isLocale } from "@/lib/i18n/config";

export default async function PacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <main id="main-content" className="min-h-screen bg-muted/25 pb-24"><div className="mx-auto max-w-4xl px-4 py-10 sm:px-6"><p className="flex items-center gap-2 text-sm font-bold text-primary"><Activity className="size-4" /> Alat bantu running</p><h1 className="mt-2 text-3xl font-extrabold">Kalkulator pace</h1><p className="mt-2 max-w-2xl text-muted-foreground">Hitung pace per kilometer dan estimasi waktu pada jarak lari umum.</p><div className="mt-8"><PaceCalculator /></div><aside className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100"><b>Catatan kesehatan:</b> Kalkulator ini bukan alat diagnosis atau rekomendasi medis. Untuk cedera, nyeri menetap, atau kekhawatiran kesehatan, konsultasikan dengan tenaga kesehatan yang kompeten.</aside></div></main>;
}
