import type { ActorRole, UserRole } from "@/domain/auth/types";

const rank: Record<UserRole, number> = {
  MEMBER: 0,
  COMMUNITY_ADMIN: 1,
  MODERATOR: 2,
  SUPER_ADMIN: 3,
};

export type Permission =
  | "content:view"
  | "thread:create"
  | "comment:create"
  | "reaction:create"
  | "bookmark:create"
  | "follow:create"
  | "event:create"
  | "event:join"
  | "message:create"
  | "report:create"
  | "profile:edit-own"
  | "community:manage-own"
  | "community:approve-member"
  | "community:manage-event"
  | "community:moderate-content"
  | "community:appoint-officer"
  | "moderation:manage"
  | "moderation:report-review"
  | "moderation:content-state"
  | "moderation:thread-lock"
  | "moderation:thread-move"
  | "moderation:user-warn"
  | "moderation:user-suspend"
  | "platform:manage";

const memberPermissions: Permission[] = [
  "content:view",
  "thread:create",
  "comment:create",
  "reaction:create",
  "bookmark:create",
  "follow:create",
  "event:create",
  "event:join",
  "message:create",
  "report:create",
  "profile:edit-own",
];

const communityAdminPermissions: Permission[] = [
  "community:manage-own",
  "community:approve-member",
  "community:manage-event",
  "community:moderate-content",
  "community:appoint-officer",
];

const moderatorPermissions: Permission[] = [
  "moderation:manage",
  "moderation:report-review",
  "moderation:content-state",
  "moderation:thread-lock",
  "moderation:thread-move",
  "moderation:user-warn",
  "moderation:user-suspend",
];

export function hasPermission(
  role: ActorRole,
  permission: Permission,
): boolean {
  if (permission === "content:view") return true;
  if (role === "GUEST") return false;
  if (role === "SUPER_ADMIN") return true;
  if (moderatorPermissions.includes(permission)) return role === "MODERATOR";
  if (communityAdminPermissions.includes(permission))
    return role === "COMMUNITY_ADMIN";
  return memberPermissions.includes(permission);
}

export function hasMinimumRole(actual: UserRole, required: UserRole): boolean {
  return rank[actual] >= rank[required];
}
export function canManage(
  ownerId: string,
  user: { id: string; role: UserRole },
): boolean {
  return ownerId === user.id || hasMinimumRole(user.role, "MODERATOR");
}
