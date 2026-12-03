import { forumInputSchema } from "@/features/forums/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError, validationError } from "@/lib/http/response";

export async function POST(request: Request) {
  const access = await requirePermission("platform:manage");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses administrator diperlukan.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const parsed = forumInputSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
    select: { id: true },
  });
  if (!category)
    return apiError("CATEGORY_NOT_FOUND", "Kategori tidak ditemukan.", 404);
  const exists = await prisma.forum.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (exists) return apiError("SLUG_TAKEN", "Slug forum sudah digunakan.", 409);
  const data = await prisma.forum.create({
    data: { ...parsed.data, ownerId: access.user.id },
  });
  return Response.json({ data }, { status: 201 });
}
