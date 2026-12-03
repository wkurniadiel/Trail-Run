import { forumUpdateSchema } from "@/features/forums/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError, validationError } from "@/lib/http/response";

async function authorize() {
  const access = await requirePermission("platform:manage");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses administrator diperlukan.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  return access;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await authorize();
  if (access instanceof Response) return access;
  const { id } = await params;
  const parsed = forumUpdateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const current = await prisma.forum.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!current)
    return apiError("FORUM_NOT_FOUND", "Forum tidak ditemukan.", 404);
  if (parsed.data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
      select: { id: true },
    });
    if (!category)
      return apiError("CATEGORY_NOT_FOUND", "Kategori tidak ditemukan.", 404);
  }
  if (parsed.data.slug) {
    const duplicate = await prisma.forum.findFirst({
      where: { slug: parsed.data.slug, NOT: { id } },
      select: { id: true },
    });
    if (duplicate)
      return apiError("SLUG_TAKEN", "Slug forum sudah digunakan.", 409);
  }
  return Response.json({
    data: await prisma.forum.update({ where: { id }, data: parsed.data }),
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await authorize();
  if (access instanceof Response) return access;
  const { id } = await params;
  const forum = await prisma.forum.findUnique({
    where: { id },
    include: { _count: { select: { threads: true } } },
  });
  if (!forum) return apiError("FORUM_NOT_FOUND", "Forum tidak ditemukan.", 404);
  if (forum._count.threads > 0)
    return apiError(
      "FORUM_NOT_EMPTY",
      "Pindahkan atau hapus semua thread sebelum menghapus forum.",
      409,
    );
  await prisma.forum.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
