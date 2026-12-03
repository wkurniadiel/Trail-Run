export type PaceResult = {
  paceSecondsPerKm: number;
  estimates: Array<{ distanceKm: number; seconds: number }>;
};

export function calculatePace(
  distanceKm: number,
  durationSeconds: number,
): PaceResult | null {
  if (
    !Number.isFinite(distanceKm) ||
    !Number.isFinite(durationSeconds) ||
    distanceKm <= 0 ||
    durationSeconds <= 0
  )
    return null;
  const paceSecondsPerKm = durationSeconds / distanceKm;
  return {
    paceSecondsPerKm,
    estimates: [5, 10, 21.0975, 42.195].map((target) => ({
      distanceKm: target,
      seconds: paceSecondsPerKm * target,
    })),
  };
}

export function formatDuration(totalSeconds: number): string {
  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${minutes}:${String(seconds).padStart(2, "0")}`;
}
