import { reactionSchema } from "@/features/interactions/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError, validationError } from "@/lib/http/response";

export async function POST(request: Request) {
  const access = await requirePermission("reaction:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const parsed = reactionSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const target = parsed.data.threadId
    ? await prisma.thread.findUnique({
        where: { id: parsed.data.threadId },
        select: { authorId: true },
      })
    : await prisma.comment.findUnique({
        where: { id: parsed.data.commentId },
        select: { authorId: true },
      });
  if (!target) return apiError("NOT_FOUND", "Konten tidak ditemukan.", 404);
  if (target.authorId === access.user.id)
    return apiError(
      "SELF_REACTION",
      "Tidak dapat memberi reaksi pada konten sendiri.",
      409,
    );
  const data = await prisma
    .$transaction(async (tx) => {
      const reaction = await tx.reaction.create({
        data: { userId: access.user.id, ...parsed.data },
      });
      await tx.reputationTransaction.create({
        data: {
          userId: target.authorId,
          points: parsed.data.threadId ? 2 : 1,
          reason: parsed.data.threadId
            ? "THREAD_REACTION_RECEIVED"
            : "COMMENT_REACTION_RECEIVED",
          entityType: parsed.data.threadId ? "THREAD" : "COMMENT",
          entityId: parsed.data.threadId ?? parsed.data.commentId,
        },
      });
      return reaction;
    })
    .catch(() => null);
  if (!data) return apiError("CONFLICT", "Reaksi sudah diberikan.", 409);
  return Response.json({ data }, { status: 201 });
}
export async function DELETE(request: Request) {
  const access = await requirePermission("reaction:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const parsed = reactionSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  await prisma.reaction.deleteMany({
    where: { userId: access.user.id, ...parsed.data },
  });
  return new Response(null, { status: 204 });
}
