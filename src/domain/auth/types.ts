export const userRoles = [
  "MEMBER",
  "COMMUNITY_ADMIN",
  "MODERATOR",
  "SUPER_ADMIN",
] as const;
export type UserRole = (typeof userRoles)[number];
export type ActorRole = "GUEST" | UserRole;
export type UserStatus =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "SUSPENDED"
  | "DEACTIVATED";
export type Visibility = "PRIVATE" | "FOLLOWERS" | "PUBLIC";
