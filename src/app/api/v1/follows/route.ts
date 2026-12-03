import { followSchema } from "@/features/interactions/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError, validationError } from "@/lib/http/response";
export async function POST(request: Request) {
  const access = await requirePermission("follow:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const parsed = followSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  if (
    parsed.data.targetType === "USER" &&
    parsed.data.targetId === access.user.id
  )
    return apiError("SELF_FOLLOW", "Tidak dapat mengikuti diri sendiri.", 409);
  const data = await prisma.follow.upsert({
    where: {
      followerId_targetType_targetId: {
        followerId: access.user.id,
        ...parsed.data,
      },
    },
    update: {},
    create: { followerId: access.user.id, ...parsed.data },
  });
  return Response.json({ data }, { status: 201 });
}
export async function DELETE(request: Request) {
  const access = await requirePermission("follow:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const parsed = followSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  await prisma.follow.deleteMany({
    where: { followerId: access.user.id, ...parsed.data },
  });
  return new Response(null, { status: 204 });
}
