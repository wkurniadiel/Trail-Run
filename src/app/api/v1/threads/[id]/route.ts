import { createThreadSchema } from "@/features/threads/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError, validationError } from "@/lib/http/response";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requirePermission("thread:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { id } = await params;
  const current = await prisma.thread.findFirst({
    where: { id, authorId: access.user.id, deletedAt: null },
    select: { id: true },
  });
  if (!current) return apiError("NOT_FOUND", "Thread tidak ditemukan.", 404);
  const parsed = createThreadSchema
    .partial()
    .refine((value) => Object.keys(value).length > 0)
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  return Response.json({
    data: await prisma.thread.update({ where: { id }, data: parsed.data }),
  });
}
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requirePermission("thread:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { id } = await params;
  const current = await prisma.thread.findFirst({
    where: { id, authorId: access.user.id, deletedAt: null },
    select: { id: true },
  });
  if (!current) return apiError("NOT_FOUND", "Thread tidak ditemukan.", 404);
  await prisma.thread.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  return new Response(null, { status: 204 });
}
