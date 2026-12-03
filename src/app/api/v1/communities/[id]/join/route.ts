import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError } from "@/lib/http/response";
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requirePermission("follow:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { id } = await params;
  const community = await prisma.community.findUnique({
    where: { id },
    select: { visibility: true },
  });
  if (!community)
    return apiError("NOT_FOUND", "Komunitas tidak ditemukan.", 404);
  const data = await prisma.communityMember.upsert({
    where: { communityId_userId: { communityId: id, userId: access.user.id } },
    update: {},
    create: {
      communityId: id,
      userId: access.user.id,
      status: community.visibility === "PRIVATE" ? "PENDING" : "ACTIVE",
    },
  });
  return Response.json({ data });
}
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requirePermission("follow:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { id } = await params;
  const community = await prisma.community.findUnique({
    where: { id },
    select: { ownerId: true },
  });
  if (community?.ownerId === access.user.id)
    return apiError(
      "OWNER_CANNOT_LEAVE",
      "Pemilik harus memindahkan kepemilikan terlebih dahulu.",
      409,
    );
  await prisma.communityMember.deleteMany({
    where: { communityId: id, userId: access.user.id },
  });
  return new Response(null, { status: 204 });
}
