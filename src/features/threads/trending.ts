export const TRENDING_FORMULA =
  "(comments×3 + reactions×2 + bookmarks×4 + ln(views+1)×0.7 + featuredBonus) / (ageHours+2)^1.35";

export type TrendingSignals = {
  comments: number;
  reactions: number;
  bookmarks: number;
  views: number;
  createdAt: Date;
  featured: boolean;
};

export function calculateTrendingScore(
  signals: TrendingSignals,
  now: Date = new Date(),
): number {
  const ageHours = Math.max(
    0,
    (now.getTime() - signals.createdAt.getTime()) / 3_600_000,
  );
  const engagement =
    signals.comments * 3 +
    signals.reactions * 2 +
    signals.bookmarks * 4 +
    Math.log1p(Math.max(0, signals.views)) * 0.7 +
    (signals.featured ? 25 : 0);
  return engagement / Math.pow(ageHours + 2, 1.35);
}
