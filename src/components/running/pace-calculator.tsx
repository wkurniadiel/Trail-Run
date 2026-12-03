"use client";

import { useMemo, useState } from "react";

import { Card } from "@/components/ui/card";
import { calculatePace, formatDuration } from "@/features/running/pace";

export function PaceCalculator() {
  const [distance, setDistance] = useState("10");
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("60");
  const [seconds, setSeconds] = useState("0");
  const result = useMemo(() => calculatePace(Number(distance), Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)), [distance, hours, minutes, seconds]);
  const inputClass = "mt-1 min-h-11 w-full rounded-xl border bg-background px-3 outline-none focus:ring-2 focus:ring-ring";

  return <div className="grid gap-6 md:grid-cols-2">
    <Card className="p-6">
      <h2 className="text-lg font-extrabold">Data aktivitas</h2>
      <label className="mt-5 block text-sm font-bold">Jarak (km)<input className={inputClass} inputMode="decimal" min="0.01" onChange={(event) => setDistance(event.target.value)} step="0.01" type="number" value={distance} /></label>
      <fieldset className="mt-4"><legend className="text-sm font-bold">Durasi</legend><div className="grid grid-cols-3 gap-3">
        {[["Jam", hours, setHours], ["Menit", minutes, setMinutes], ["Detik", seconds, setSeconds]].map(([label, value, setter]) => <label className="text-xs text-muted-foreground" key={String(label)}>{String(label)}<input className={inputClass} min="0" onChange={(event) => (setter as (value: string) => void)(event.target.value)} type="number" value={String(value)} /></label>)}
      </div></fieldset>
    </Card>
    <Card className="p-6">
      <h2 className="text-lg font-extrabold">Hasil</h2>
      {result ? <><p className="mt-5 text-sm text-muted-foreground">Pace rata-rata</p><p className="text-4xl font-extrabold text-primary">{formatDuration(result.paceSecondsPerKm)} <span className="text-base">/km</span></p><dl className="mt-6 divide-y">{result.estimates.map((estimate) => <div className="flex justify-between py-3" key={estimate.distanceKm}><dt>{estimate.distanceKm === 21.0975 ? "Half Marathon" : estimate.distanceKm === 42.195 ? "Marathon" : `${estimate.distanceKm}K`}</dt><dd className="font-bold tabular-nums">{formatDuration(estimate.seconds)}</dd></div>)}</dl><p className="mt-4 text-xs leading-5 text-muted-foreground">Estimasi menggunakan pace konstan dan bukan prediksi performa. Medan, cuaca, elevasi, serta kondisi tubuh dapat mengubah hasil aktual.</p></> : <p className="mt-5 text-sm text-muted-foreground">Masukkan jarak dan durasi yang valid.</p>}
    </Card>
  </div>;
}
