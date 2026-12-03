import { describe, expect, it } from "vitest";

import {
  categoryUpdateSchema,
  forumInputSchema,
} from "@/features/forums/validation";

describe("forum administration validation", () => {
  it("accepts category activation changes", () => {
    const result = categoryUpdateSchema.safeParse({ isActive: false });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.isActive).toBe(false);
  });

  it("rejects an empty category update", () => {
    expect(categoryUpdateSchema.safeParse({}).success).toBe(false);
  });

  it("rejects malformed forum identifiers and slugs", () => {
    const result = forumInputSchema.safeParse({
      categoryId: "not-a-uuid",
      name: "Forum Uji",
      slug: "Slug Tidak Valid",
      description: "Deskripsi forum yang valid.",
      segment: "RUNNING",
    });

    expect(result.success).toBe(false);
  });
});
