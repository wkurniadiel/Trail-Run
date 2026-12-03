import { describe, expect, it } from "vitest";
import { calculatePace, formatDuration } from "@/features/running/pace";

describe("pace calculator", () => {
  it("calculates pace and common-distance estimates", () => {
    const result = calculatePace(10, 3600);
    expect(result?.paceSecondsPerKm).toBe(360);
    expect(formatDuration(result?.estimates[0]?.seconds ?? 0)).toBe("30:00");
  });
  it("rejects invalid values", () => expect(calculatePace(0, 3600)).toBeNull());
});
