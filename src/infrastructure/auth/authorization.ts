import "server-only";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import type { UserRole } from "@/domain/auth/types";
import {
  canManage,
  hasMinimumRole,
  hasPermission,
  type Permission,
} from "@/features/auth/rbac";
import { authOptions } from "@/infrastructure/auth/options";

export async function requireUser(locale = "id") {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect(`/${locale}/login`);
  return session.user;
}

export async function requireRole(minimumRole: UserRole, locale = "id") {
  const user = await requireUser(locale);
  if (!hasMinimumRole(user.role, minimumRole))
    redirect(`/${locale}/unauthorized`);
  return user;
}

export async function requirePermission(permission: Permission) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id)
    return { ok: false as const, error: "UNAUTHORIZED" as const };
  if (!hasPermission(session.user.role, permission))
    return { ok: false as const, error: "FORBIDDEN" as const };
  return { ok: true as const, user: session.user };
}

export { canManage };
