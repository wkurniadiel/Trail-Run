import { commentCreateSchema } from "@/features/interactions/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import {
  hasTrustedOrigin,
  requestIdentity,
  takeRateLimit,
} from "@/infrastructure/security/rate-limit";
import { apiError, validationError } from "@/lib/http/response";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  const access = await requirePermission("comment:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Silakan masuk untuk berkomentar.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  if (
    !takeRateLimit(
      `comment:${access.user.id}:${requestIdentity(request)}`,
      20,
      60_000,
    ).allowed
  )
    return apiError("RATE_LIMITED", "Terlalu banyak komentar.", 429);
  const parsed = commentCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const thread = await prisma.thread.findFirst({
    where: { id: parsed.data.threadId, deletedAt: null },
    select: { id: true, status: true },
  });
  if (!thread) return apiError("NOT_FOUND", "Thread tidak ditemukan.", 404);
  if (thread.status === "LOCKED")
    return apiError("THREAD_LOCKED", "Thread telah dikunci.", 409);
  if (parsed.data.parentId) {
    const parent = await prisma.comment.findUnique({
      where: { id: parsed.data.parentId },
      select: { threadId: true, parentId: true },
    });
    if (!parent || parent.threadId !== thread.id)
      return apiError("INVALID_PARENT", "Komentar induk tidak valid.", 400);
    if (parent.parentId)
      return apiError("MAX_DEPTH", "Balasan maksimal dua level.", 400);
  }
  const data = await prisma.$transaction(async (tx) => {
    const comment = await tx.comment.create({
      data: { ...parsed.data, authorId: access.user.id },
    });
    await tx.thread.update({
      where: { id: thread.id },
      data: { lastActivityAt: new Date() },
    });
    return comment;
  });
  return Response.json({ data }, { status: 201 });
}
