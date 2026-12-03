import { moderationSchema } from "@/features/interactions/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { hasTrustedOrigin } from "@/infrastructure/security/rate-limit";
import { apiError, validationError } from "@/lib/http/response";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  const access = await requirePermission("moderation:manage");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses moderator diperlukan.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const parsed = moderationSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const data = await prisma.$transaction(async (tx) => {
    const action = await tx.moderationAction.create({
      data: { actorId: access.user.id, ...parsed.data },
    });
    await tx.auditLog.create({
      data: {
        actorId: access.user.id,
        action: `MODERATION_${parsed.data.type}`,
        entityType: parsed.data.entityType,
        entityId: parsed.data.entityId,
        summary: parsed.data.reason,
        metadata: {
          notes: parsed.data.notes ?? null,
          expiresAt: parsed.data.expiresAt?.toISOString() ?? null,
        },
      },
    });
    if (
      parsed.data.entityType === "THREAD" &&
      ["HIDE", "DELETE", "RESTORE", "LOCK", "UNLOCK"].includes(parsed.data.type)
    ) {
      await tx.thread.update({
        where: { id: parsed.data.entityId },
        data:
          parsed.data.type === "LOCK"
            ? { status: "LOCKED" }
            : parsed.data.type === "UNLOCK"
              ? { status: "PUBLISHED" }
              : parsed.data.type === "RESTORE"
                ? { deletedAt: null }
                : { deletedAt: new Date() },
      });
    }
    return action;
  });
  return Response.json({ data }, { status: 201 });
}
