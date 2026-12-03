import { describe, expect, it } from "vitest";
import {
  countMentions,
  sanitizeRichTextSource,
} from "@/infrastructure/security/content";
import { createThreadSchema } from "@/features/threads/validation";

describe("user content security", () => {
  it("removes HTML and unsafe protocols", () =>
    expect(
      sanitizeRichTextSource("<script>alert(1)</script> javascript:run"),
    ).toBe("alert(1) run"));
  it("counts bounded username mentions", () =>
    expect(countMentions("Halo @raka dan @dinda_10")).toBe(2));
  it("rejects more than five mentions", () => {
    const content =
      "Diskusi aman yang cukup panjang " +
      [1, 2, 3, 4, 5, 6].map((n) => `@user${n}`).join(" ");
    expect(
      createThreadSchema.safeParse({
        forumId: crypto.randomUUID(),
        title: "Judul thread valid",
        content,
      }).success,
    ).toBe(false);
  });
});
