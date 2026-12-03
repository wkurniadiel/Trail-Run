import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { hasTrustedOrigin } from "@/infrastructure/security/rate-limit";
import { apiError } from "@/lib/http/response";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  const access = await requirePermission("message:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { userId } = await params;
  if (userId === access.user.id)
    return apiError("SELF_BLOCK", "Tidak dapat memblokir diri sendiri.", 409);
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!target) return apiError("NOT_FOUND", "Pengguna tidak ditemukan.", 404);
  const data = await prisma.userBlock.upsert({
    where: {
      blockerId_blockedId: { blockerId: access.user.id, blockedId: userId },
    },
    update: {},
    create: { blockerId: access.user.id, blockedId: userId },
  });
  return Response.json({ data });
}
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  const access = await requirePermission("message:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { userId } = await params;
  await prisma.userBlock.deleteMany({
    where: { blockerId: access.user.id, blockedId: userId },
  });
  return new Response(null, { status: 204 });
}
