import { describe, expect, it } from "vitest";
import {
  calculateTrendingScore,
  TRENDING_FORMULA,
} from "@/features/threads/trending";

const now = new Date("2026-08-04T12:00:00Z");
describe("trending score", () => {
  it("documents all weighted signals", () => {
    expect(TRENDING_FORMULA).toContain("comments");
    expect(TRENDING_FORMULA).toContain("views");
  });
  it("applies time decay", () => {
    const base = {
      comments: 10,
      reactions: 10,
      bookmarks: 2,
      views: 100,
      featured: false,
    };
    expect(
      calculateTrendingScore(
        { ...base, createdAt: new Date("2026-08-04T11:00:00Z") },
        now,
      ),
    ).toBeGreaterThan(
      calculateTrendingScore(
        { ...base, createdAt: new Date("2026-07-28T12:00:00Z") },
        now,
      ),
    );
  });
  it("boosts featured threads without bypassing decay", () => {
    const base = {
      comments: 0,
      reactions: 0,
      bookmarks: 0,
      views: 0,
      createdAt: now,
    };
    expect(
      calculateTrendingScore({ ...base, featured: true }, now),
    ).toBeGreaterThan(
      calculateTrendingScore({ ...base, featured: false }, now),
    );
  });
});
