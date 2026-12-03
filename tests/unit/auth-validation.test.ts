import { describe, expect, it } from "vitest";
import { registerSchema } from "@/features/auth/validation";

describe("registerSchema", () => {
  it("normalizes email and username", () => {
    const result = registerSchema.parse({
      name: "Rani Explorer",
      username: "RANI_RUN",
      email: "RANI@EXAMPLE.COM",
      password: "JelajahBareng2026",
    });
    expect(result.email).toBe("rani@example.com");
    expect(result.username).toBe("rani_run");
  });

  it.each(["short", "alllowercase123", "ALLUPPERCASE123", "NoNumberPassword"])(
    "rejects weak password %s",
    (password) => {
      expect(
        registerSchema.safeParse({
          name: "Rani",
          username: "rani_run",
          email: "rani@example.com",
          password,
        }).success,
      ).toBe(false);
    },
  );
});
