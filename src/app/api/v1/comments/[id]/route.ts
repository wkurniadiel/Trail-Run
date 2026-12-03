import { commentUpdateSchema } from "@/features/interactions/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError, validationError } from "@/lib/http/response";

async function owner(id: string, userId: string) {
  return prisma.comment.findFirst({
    where: { id, authorId: userId, deletedAt: null },
    select: { id: true },
  });
}
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requirePermission("comment:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { id } = await params;
  if (!(await owner(id, access.user.id)))
    return apiError("NOT_FOUND", "Komentar tidak ditemukan.", 404);
  const parsed = commentUpdateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  return Response.json({
    data: await prisma.comment.update({ where: { id }, data: parsed.data }),
  });
}
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requirePermission("comment:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { id } = await params;
  if (!(await owner(id, access.user.id)))
    return apiError("NOT_FOUND", "Komentar tidak ditemukan.", 404);
  await prisma.comment.update({
    where: { id },
    data: { deletedAt: new Date(), content: "" },
  });
  return new Response(null, { status: 204 });
}
