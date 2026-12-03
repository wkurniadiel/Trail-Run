import { categoryInputSchema } from "@/features/forums/validation";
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

export async function GET() {
  const access = await authorize();
  if (access instanceof Response) return access;
  const data = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { forums: true } } },
  });
  return Response.json({ data });
}

export async function POST(request: Request) {
  const access = await authorize();
  if (access instanceof Response) return access;
  const parsed = categoryInputSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const exists = await prisma.category.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (exists)
    return apiError("SLUG_TAKEN", "Slug kategori sudah digunakan.", 409);
  const data = await prisma.category.create({ data: parsed.data });
  return Response.json({ data }, { status: 201 });
}
