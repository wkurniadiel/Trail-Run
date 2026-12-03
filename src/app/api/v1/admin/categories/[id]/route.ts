import { categoryUpdateSchema } from "@/features/forums/validation";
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
  const parsed = categoryUpdateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const current = await prisma.category.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!current)
    return apiError("CATEGORY_NOT_FOUND", "Kategori tidak ditemukan.", 404);
  if (parsed.data.slug) {
    const duplicate = await prisma.category.findFirst({
      where: { slug: parsed.data.slug, NOT: { id } },
      select: { id: true },
    });
    if (duplicate)
      return apiError("SLUG_TAKEN", "Slug kategori sudah digunakan.", 409);
  }
  return Response.json({
    data: await prisma.category.update({ where: { id }, data: parsed.data }),
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await authorize();
  if (access instanceof Response) return access;
  const { id } = await params;
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { forums: true } } },
  });
  if (!category)
    return apiError("CATEGORY_NOT_FOUND", "Kategori tidak ditemukan.", 404);
  if (category._count.forums > 0)
    return apiError(
      "CATEGORY_NOT_EMPTY",
      "Pindahkan atau hapus semua forum sebelum menghapus kategori.",
      409,
    );
  await prisma.category.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
