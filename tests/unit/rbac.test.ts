import { describe, expect, it } from "vitest";
import { canManage, hasMinimumRole, hasPermission } from "@/features/auth/rbac";

describe("RBAC policy", () => {
  it("orders roles from member through admin", () => {
    expect(hasMinimumRole("MEMBER", "COMMUNITY_ADMIN")).toBe(false);
    expect(hasMinimumRole("MODERATOR", "COMMUNITY_ADMIN")).toBe(true);
    expect(hasMinimumRole("SUPER_ADMIN", "SUPER_ADMIN")).toBe(true);
  });

  it("enforces guest, community admin, moderator, and super admin permissions", () => {
    expect(hasPermission("GUEST", "content:view")).toBe(true);
    expect(hasPermission("GUEST", "thread:create")).toBe(false);
    expect(hasPermission("MEMBER", "thread:create")).toBe(true);
    expect(hasPermission("COMMUNITY_ADMIN", "community:manage-own")).toBe(true);
    expect(hasPermission("MODERATOR", "moderation:manage")).toBe(true);
    expect(hasPermission("SUPER_ADMIN", "platform:manage")).toBe(true);
  });

  it("does not leak privileged permissions across scoped roles", () => {
    expect(hasPermission("MEMBER", "community:manage-own")).toBe(false);
    expect(hasPermission("COMMUNITY_ADMIN", "moderation:manage")).toBe(false);
    expect(hasPermission("MODERATOR", "community:manage-own")).toBe(false);
    expect(hasPermission("MODERATOR", "platform:manage")).toBe(false);
  });

  it("allows owners and moderators to manage content", () => {
    expect(canManage("u1", { id: "u1", role: "MEMBER" })).toBe(true);
    expect(canManage("u1", { id: "u2", role: "MODERATOR" })).toBe(true);
    expect(canManage("u1", { id: "u2", role: "COMMUNITY_ADMIN" })).toBe(false);
  });
});
